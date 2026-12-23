const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const request=require('supertest')
const crypto=require('crypto')
const Product=require('../models/product')
const User=require('../models/User')
const Order=require('../models/Order')
const {start}=require('./database')
let ctx,shop,admin,guest,product,base
function client(){
 const agent=request.agent(ctx.app)
 return (method,path,body)=>agent[method]('/api/'+path).set('Origin',process.env.CLIENT_ORIGIN).set('X-Shop-Request','1').send(body)
}
before(async()=>{
 ctx=await start()
 product=ctx.products[3]
 shop=client();admin=client();guest=client()
 for(const [send,u] of [[shop,ctx.customer],[admin,ctx.admin]])await send('post','auth/login',{email:u.email,password:ctx.password}).expect(200)
 base={method:'COD',orderItems:[{product:product.id,qty:1,price:1}],shippingAddress:{fullName:'Buyer',phone:'9876543210',flat:'Flat 1',area:'Test Road',city:'Pune',state:'Maharashtra',pincode:'411001'},expectedTotal:product.price*100}
})
after(async()=>ctx?.stop())
test('origin, category permissions, admin protection and no credential exposure',async()=>{
 await request(ctx.app).post('/api/auth/logout').expect(403)
 await shop('post','categories',{name:'X'}).expect(403)
 await guest('delete','categories/'+ctx.categories.Fashion.id).expect(401)
 await admin('delete','users/'+ctx.admin.id).expect(403)
 const r=await admin('get','users').expect(200)
 assert.ok(!/password|token|hash|address/i.test(r.text))
 await admin('post','categories',{name:'New'}).expect(200)
 await admin('delete','categories/'+ctx.categories.Fashion.id).expect(409)
 await shop('get','products?keyword=%5B').expect(200)
})
test('signup, mail links, cooldown, session revocation and reset',async()=>{
 const data={email:'signup@example.invalid',name:'New user',password:ctx.password,isAdmin:true}
 const a=client()
 await a('post','auth/register',data).expect(201)
 await a('post','auth/login',data).expect(403)
 await a('post','auth/resend',data).expect(200)
 assert.equal(ctx.mailbox.length,1)
 const token=ctx.mailbox.at(-1).text.split('#')[1].slice(0,64)
 await a('post','auth/verify',{token}).expect(200)
 await a('post','auth/verify',{token}).expect(400)
 const login=await a('post','auth/login',data).expect(200)
 assert.equal(login.body.isAdmin,false)
 assert.match(login.headers['set-cookie'][0],/HttpOnly/)
 const response=await a('post','auth/forgot-password',data).expect(200)
 assert.deepEqual(response.body,(await a('post','auth/forgot-password',{email:'none@example.invalid'})).body)
 for(let i=0;ctx.mailbox.length<2&&i<20;i++)await new Promise(r=>setTimeout(r,20))
 const reset={token:ctx.mailbox.at(-1).text.split('#')[1].slice(0,64),password:crypto.randomUUID()}
 await a('post','auth/reset-password',reset).expect(200)
 await a('post','auth/reset-password',reset).expect(400)
 await a('get','orders/myorders').expect(401)
 await a('post','auth/login',{...data,password:reset.password}).expect(200)
 await a('post','auth/logout').expect(200)
 await a('get','orders/myorders').expect(401)
})
test('address CRUD, profile and wishlist round trip',async()=>{
 const record=await shop('post','address',base.shippingAddress).expect(200)
 const path='address/'+record.body[0]._id
 await shop('put',path,{...base.shippingAddress,flat:'Apt 2'}).expect(200)
 assert.equal((await shop('get','auth/session')).body.addresses[0].flat,'Apt 2')
 await shop('delete',path).expect(200)
 assert.equal((await shop('get','address')).body.length,0)
 await shop('put','auth/profile',{name:'Customer',isAdmin:true}).expect(200)
 await shop('post','wishlist',{productId:product.id}).expect(200)
 assert.equal((await shop('get','wishlist')).body.length,1)
 await shop('delete','wishlist/'+product.id).expect(200)
})
test('totals, coupon, stock, ownership, idempotency and cancellation',async()=>{
 await admin('post','coupons',{code:'SAVE',percent:10,minimum:0,active:true,expires:new Date(Date.now()+360000)}).expect(200)
 const q=await shop('post','orders/quote',{...base,code:'SAVE'}).expect(200)
 assert.equal(q.body.total,base.expectedTotal*.9)
 await shop('post','orders/quote',{orderItems:[{product:product.id,qty:-1}]}).expect(400)
 const data={...base,requestId:crypto.randomUUID(),totalPrice:1}
 await shop('post','orders',{...data,expectedTotal:100}).expect(409)
 const r=await shop('post','orders',data).expect(201)
 assert.equal(r.body.totalPrice,product.price)
 await shop('post','orders',{...data,expectedTotal:1000}).expect(409)
 assert.equal((await shop('post','orders',data)).body._id,r.body._id)
 const other=await User.create({name:'Other',email:'other@example.invalid',password:ctx.password})
 const another=client()
 await another('post','auth/login',{email:other.email,password:ctx.password}).expect(200)
 for(const path of ['','/invoice'])await another('get','orders/'+r.body._id+path).expect(404)
 for(let i=0;i<2;i++)await shop('put','orders/'+r.body._id+'/cancel',{}).expect(200)
 assert.equal((await Product.findById(product.id)).stock,product.stock)
})
test('concurrent last unit, legal timeline, COD, delivered PDF and reviews',async()=>{
 const p=ctx.products[0]
 await Product.updateOne({_id:p.id},{stock:1})
 const input={...base,orderItems:[{product:p.id,qty:1}],expectedTotal:p.price*100}
 const results=await Promise.all([1,2].map(()=>shop('post','orders',{...input,requestId:crypto.randomUUID()})))
 assert.deepEqual(results.map(r=>r.status).sort(),[201,409])
 const url='orders/'+results.find(r=>r.status===201).body._id
 await shop('get',url+'/invoice').expect(403)
 await shop('post','products/'+p.id+'/reviews',{rating:4,comment:'Nice'}).expect(403)
 await admin('put',url+'/deliver',{}).expect(409)
 for(const status of ['Packed','Shipped','Out for Delivery','Delivered'])await admin('put',url+'/status',{status,tracking:{carrier:'Sample',number:'A1'},collected:true}).expect(200)
 for(const agent of [shop,admin]){const pdf=await agent('get',url+'/invoice').expect(200);assert.equal(pdf.body.toString('ascii',0,4),'%PDF')}
 await shop('post','products/'+p.id+'/reviews',{rating:4,comment:'Nice'}).expect(200)
 await shop('post','products/'+p.id+'/reviews',{rating:4,comment:'Nice'}).expect(409)
})
test('test-only payment, signature, captured amount and webhook replay with mocked provider',async()=>{
 const gateway=require('../payments')
 const data={...base,requestId:crypto.randomUUID(),method:'Razorpay Test'}
 process.env.RAZORPAY_KEY_ID='rzp_live_blocked'
 await shop('post','orders',data).expect(503)
 Object.assign(process.env,{RAZORPAY_KEY_ID:'rzp_test_fixture',RAZORPAY_KEY_SECRET:crypto.randomUUID(),RAZORPAY_WEBHOOK_SECRET:crypto.randomUUID()})
 const sign=(v,key)=>crypto.createHmac('sha256',key).update(v).digest('hex')
 gateway.create=async o=>({id:'order_'+o.id,amount:o.totals.total,currency:'INR'})
 const r=await shop('post','orders',data).expect(201)
 const url='orders/'+r.body._id+'/verify'
 const order=r.body.providerOrder
 const payment={id:'pay_fixture',order_id:order,status:'captured',currency:'INR',amount:1,captured:true}
 gateway.fetch=async()=>payment
 const body={razorpay_payment_id:payment.id,razorpay_order_id:order}
 await shop('post',url,body).expect(400)
 body.razorpay_signature=sign(order+'|'+payment.id,process.env.RAZORPAY_KEY_SECRET)
 await shop('post',url,body).expect(409)
 payment.amount=data.expectedTotal
 await shop('post',url,body).expect(200)
 const raw=JSON.stringify({event:'payment.captured',payload:{payment:{entity:payment}}},null,2)
 const hook=sig=>request(ctx.app).post('/api/payments/webhook').type('json').set('x-razorpay-signature',sig).send(raw)
 await hook('bad').expect(400)
 for(let i=0;i<2;i++)await hook(sign(raw,process.env.RAZORPAY_WEBHOOK_SECRET)).expect(200)
 assert.equal((await Order.findById(r.body._id)).timeline.length,2)
 gateway.list=async()=>({items:[]})
 const pending=await shop('post','orders',{...data,requestId:crypto.randomUUID()}).expect(201)
 await Order.updateOne({_id:pending.body._id},{expiresAt:new Date(0)})
 await require('../controllers/orderController').reconcile()
 assert.equal((await Order.findById(pending.body._id)).paymentStatus,'Expired')
})
test('shopping context, local orders, provider failure and timeout',async()=>{
 const ask=async(message,previous=[])=>(await shop('post','chat',{message,previous}).expect(200)).body
 const phones=await ask('70,000 ke andar phone')
 assert.ok(phones.products.length&&phones.products.every(p=>p.price<=70000&&!/headphone|rockerz|wh-1000/i.test(p.name)))
 assert.equal((await ask('isme se sabse sasta?',phones.products.map(p=>p._id))).products.length,1)
 assert.ok((await ask('music ke liye kya lu?')).products.length)
 assert.ok((await ask('mera order kaha hai?')).orders.length)
 const orig=global.fetch
 process.env.GEMINI_API_KEY=crypto.randomUUID()
 try{
 global.fetch=async()=>{throw new DOMException('timeout','TimeoutError')}
 assert.equal((await ask('music')).source,'store')
 await new Promise(r=>setTimeout(r,2600))
 global.fetch=async()=>({ok:false,status:429})
 assert.equal((await ask('music')).source,'store')
 }finally{global.fetch=orig;delete process.env.GEMINI_API_KEY}
})
