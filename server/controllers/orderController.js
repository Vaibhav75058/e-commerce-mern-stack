const Order=require('../models/Order')
const Product=require('../models/product')
const {Coupon}=require('../models/Store')
const {z,id,fail,line,address,found,production}=require('../lib')
const {available,photo}=require('../catalog')
const gateway=require('../payments')
const env=process.env
const actions={Processing:'Packed',Packed:'Shipped',Shipped:'Out for Delivery','Out for Delivery':'Delivered'}
const method='Razorpay Test'
const item=z.object({product:id,qty:z.int().min(1).max(25),variant:z.string().max(40).default('')})
const basket=z.object({orderItems:z.array(item).min(1).max(50),code:z.string().trim().max(24).toUpperCase().default('')})
const orderData=basket.extend({shippingAddress:address,requestId:z.uuid(),method:z.enum(['COD',method]),expectedTotal:z.int().positive()})
function rules(){
 const number=(name,max)=>{
 if(!env[name]&&!production)return 0
 if(!/^\d+$/.test(env[name])||Number(env[name])>max)fail(503,'Shipping and tax settings need confirmation')
 return Number(env[name])
 }
 return {shipping:number('SHIPPING_PAISE',10000000),bps:number('TAX_BPS',10000),free:env.FREE_SHIPPING_PAISE?number('FREE_SHIPPING_PAISE',1000000000):0}
}
async function calculate(data,session=null){
 const {shipping:fee,bps,free}=rules()
 const ids=[...new Set(data.orderItems.map(i=>i.product))]
 const products=await Product.find({...available,_id:{$in:ids}}).session(session).lean()
 const quantities=new Map()
 const orderItems=data.orderItems.map(({product,qty,variant})=>{
 const p=products.find(p=>String(p._id)===product)
 const count=(quantities.get(product)||0)+qty
 if(!p||count>p.stock||count>25)fail(409,'Insufficient stock. Please update your cart.')
 if(p.variants?.length?!p.variants.includes(variant):!!variant)fail(400,'Select a valid variant')
 quantities.set(product,count)
 return {product,qty,variant,name:p.name,image:photo(p),price:p.price,unitPaise:Math.round(p.price*100)}
 })
 const subtotal=orderItems.reduce((a,i)=>a+i.qty*i.unitPaise,0)
 let discount=0
 if(data.code){
 const coupon=await Coupon.findOne({code:data.code,expires:{$gt:new Date()},active:true,minimum:{$lte:subtotal}}).session(session)
 if(!coupon)fail(400,'Coupon is invalid, expired or below its minimum spend')
 discount=Math.round(subtotal*coupon.percent/100)
 }
 const shipping=free&&subtotal-discount>=free?0:fee
 const tax=Math.round((subtotal-discount)*bps/10000)
 const total=subtotal-discount+shipping+tax
 if(!Number.isSafeInteger(total)||total<1||total>1000000000)fail(400,'Order amount outside supported range')
 if(session)for(const [key,count] of quantities){
 const r=await Product.updateOne({...available,_id:key,stock:{$gte:count}},{$inc:{stock:-count}},{session})
 if(!r.modifiedCount)fail(409,'Stock changed')
 }
 return {orderItems,totals:{subtotal,shipping,tax,total,discount,code:data.code}}
}
exports.quote=async(req,res)=>res.json((await calculate(basket.parse(req.body))).totals)
function change(o,status){
 if(!o.timeline.length&&o.createdAt)o.timeline.push({status:o.status,at:o.createdAt})
 o.status=status
 o.timeline.push({status,at:new Date()})
}
function present(order){
 const o=order.toObject?order.toObject():order
 delete o.fingerprint
 if(o.isDelivered)o.status='Delivered'
 o.orderItems=o.orderItems.map(i=>({...i,image:photo(i)}))
 if(o.providerOrder&&o.paymentStatus==='Pending'&&gateway.enabled())o.keyId=env.RAZORPAY_KEY_ID
 return o
}
const transact=fn=>Order.db.transaction(fn)
async function owned(req,session=null,admin=true){
 return found(await Order.findOne({_id:id.parse(req.params.id),...(admin&&req.user.isAdmin?{}:{user:req.user._id})}).session(session))
}
exports.createOrder=async(req,res)=>{
 const data=orderData.parse(req.body)
 const online=data.method===method
 const filter={user:req.user._id,requestId:data.requestId}
 const fingerprint=require('node:crypto').createHash('sha256').update(JSON.stringify(data)).digest('hex')
 function replay(order){
 if(order.fingerprint!==fingerprint)fail(409,'This checkout was used already. Check My orders before trying again.')
 return res.json(present(order))
 }
 const existing=await Order.findOne(filter)
 if(existing)return replay(existing)
 if(online)gateway.check()
 const a=data.shippingAddress
 let o
 try{
 o=await transact(async session=>{
 const snapshot=await calculate(data,session)
 if(snapshot.totals.total!==data.expectedTotal)fail(409,'Totals changed. Review your cart again.')
 const status=online?'Awaiting payment':'Processing'
 const order=new Order({...snapshot,...filter,fingerprint,shippingAddress:{...a,address:a.flat+', '+a.area},buyer:req.user.name,
 seller:{name:env.SELLER_NAME,address:env.SELLER_ADDRESS,gstin:env.SELLER_GSTIN},
 invoiceTest:online||!production||env.ENABLE_COD_INVOICES!=='true'||!env.SELLER_NAME||!env.SELLER_ADDRESS,
 method:data.method,status,timeline:[{status,at:new Date()}],reserved:true,totalPrice:snapshot.totals.total/100,
 paymentStatus:online?'Pending':'Due',expiresAt:online?new Date(Date.now()+15*60000):undefined})
 return order.save({session})
 })
 }catch(err){
 if(err.code===11000||err.status===409){const prior=await Order.findOne(filter);if(prior)return replay(prior)}
 throw err
 }
 if(online){
 try{
 const remote=await gateway.create(o)
 if(!/^order_\w+$/.test(remote.id)||remote.currency!=='INR'||Number(remote.amount)!==o.totals.total)fail(502,'Gateway order mismatch')
 o=found(await Order.findOneAndUpdate({_id:o.id,paymentStatus:'Pending'},{providerOrder:remote.id},{returnDocument:'after'}))
 }catch(err){await release(o.id,'Failed');throw err}
 }
 res.status(201).json(present(o))
}
async function release(key,reason,req){
 return transact(async session=>{
 const o=req?await owned(req,session):found(await Order.findById(key).session(session))
 if(o.status==='Cancelled')return o
 if(o.isDelivered||o.isPaid||!['Processing','Awaiting payment'].includes(o.status)){
 if(!req)return o
 fail(409,'This order cannot be cancelled')
 }
 if(o.reserved)for(const i of o.orderItems)await Product.updateOne({_id:i.product},{$inc:{stock:i.qty}},{session})
 o.reserved=false
 o.paymentStatus=reason
 change(o,'Cancelled')
 return o.save({session})
 })
}
exports.cancel=async(req,res)=>res.json(present(await release(req.params.id,'Cancelled',req)))
async function capture(key,p){
 return transact(async session=>{
 const o=found(await Order.findById(key).session(session))
 if(o.method!==method||!o.providerOrder||o.providerOrder!==p.order_id||p.amount!==o.totals.total||p.currency!=='INR'||p.status!=='captured'||p.captured!==true||!/^pay_\w+$/.test(p.id))fail(409,'Payment is not confirmed')
 if(o.paymentId===p.id)return o
 if(o.paymentId)fail(409,'Already reconciled')
 o.paymentId=p.id
 if(!o.reserved||o.status==='Cancelled'){
 o.paymentStatus='Late capture · review'
 }else{
 o.isPaid=true
 o.paidAt=new Date()
 o.paymentStatus='Captured (test)'
 change(o,'Processing')
 }
 return o.save({session})
 })
}
exports.verify=async(req,res)=>{
 const o=await owned(req,null,false)
 const {razorpay_payment_id:pay,razorpay_order_id:order,razorpay_signature:sig}=req.body
 if(!o.providerOrder||o.providerOrder!==order||typeof pay!=='string'||!/^pay_\w+$/.test(pay))fail(400,'Invalid payment reference')
 gateway.signature(o.providerOrder+'|'+pay,sig)
 const p=await gateway.fetch(pay)
 if(p.id!==pay)fail(409,'Reference mismatch')
 res.json(present(await capture(o.id,p)))
}
exports.webhook=async(req,res)=>{
 gateway.signature(req.body,req.get('x-razorpay-signature'),true)
 const event=JSON.parse(req.body.toString('utf8'))
 const p=event.payload?.payment?.entity
 if(['order.paid','payment.captured','payment.failed'].includes(event.event)&&typeof p?.order_id==='string'&&typeof p.id==='string'){
 const o=await Order.findOne({providerOrder:p.order_id})
 if(o){
 const actual=await gateway.fetch(p.id)
 if(actual.order_id!==o.providerOrder||actual.id!==p.id)fail(400,'Invalid reference')
 if(actual.status==='captured')await capture(o.id,actual)
 else if(actual.status==='failed'&&event.event==='payment.failed')await reconcileOne(o,true)
 }
 }
 res.json({received:true})
}
async function reconcileOne(o,failed=false){
 if(o.providerOrder){
 let items
 try{({items}=await gateway.list(o.providerOrder))}catch(error){
 if(o.expiresAt<=new Date())return release(o.id,'Expired · verify gateway')
 throw error
 }
 const captured=items.find(p=>p.status==='captured')
 if(captured)return capture(o.id,captured)
 if(items.some(p=>p.status==='authorized')&&o.expiresAt>new Date())return o
 }
 if(failed||o.expiresAt<=new Date())return release(o.id,failed?'Failed':'Expired')
 return o
}
exports.reconcile=async()=>{
 const orders=await Order.find({paymentStatus:'Pending'}).sort({expiresAt:1}).limit(100)
 for(const o of orders)try{await reconcileOne(o)}catch{console.warn('Pending payment needs reconciliation')}
}
exports.refresh=async(req,res)=>{
 const o=await owned(req)
 res.json(present(o.paymentStatus==='Pending'?await reconcileOne(o):o))
}
exports.status=async(req,res)=>{
 const o=await transact(async session=>{
 const o=await owned(req,session)
 const next=req.path.endsWith('/deliver')?'Delivered':line(40).parse(req.body.status)
 if(o.isDelivered||!Object.hasOwn(actions,o.status)||actions[o.status]!==next)fail(409,'Invalid order transition')
 if(next==='Shipped')o.tracking=z.object({carrier:line(70),number:line(100),url:z.url({protocol:/^https$/}).max(500).or(z.literal('')).optional()}).parse(req.body.tracking)
 if(next==='Delivered'){
 if(!o.isPaid){
 if(req.body.collected!==true||o.method===method)fail(409,'Confirm cash collection before delivery')
 o.paymentStatus='Collected';o.isPaid=true;o.paidAt=new Date()
 }
 o.reserved=false;o.isDelivered=true;o.deliveredAt=new Date()
 }
 change(o,next)
 return o.save({session})
 })
 res.json(present(o))
}
exports.getMyOrders=async(req,res)=>res.json((await Order.find({user:req.user._id}).sort({createdAt:-1})).map(present))
exports.getAllOrders=async(req,res)=>res.json((await Order.find().populate('user','name email').sort({createdAt:-1})).map(present))
exports.getOrderById=async(req,res)=>res.json(present(await owned(req)))
exports.invoice=async(req,res)=>{
 const o=await owned(req)
 if(!o.isDelivered)fail(403,'Available after delivery')
 require('../invoice')(o,res)
}
