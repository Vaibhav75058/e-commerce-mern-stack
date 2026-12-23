const Product=require('../models/product')
const Category=require('../models/category')
const Order=require('../models/Order')
const {z,id,line,fail,found}=require('../lib')
const {current}=require('../middleware/authMiddleware')
const {photo}=require('../catalog')
const image=exports.image=z.string().max(1024).regex(/^(https:\/\/[^\s]+|\/api\/media\/[a-f0-9]{24}|\/studio\/[a-z]+\.webp)$/)
const price=z.number().min(0).max(10000000).multipleOf(.01)
const fields=z.object({name:line(),description:line(4000),price:price.positive(),category:id,image,brand:line(80),stock:z.int().min(0).max(1000000),originalPrice:price.optional(),deliveryDays:z.string().trim().max(50).optional(),inStock:z.boolean().optional(),offers:z.array(line()).max(10).optional(),gallery:z.array(image).max(8).optional(),variants:z.array(line(40)).max(20).optional()})
function present(p){
 const {reviews,user,...item}=p
 const visible=(reviews||[]).filter(r=>!r.hidden)
 return {...item,image:photo(p),reviews:visible.map(({_id,name,comment,rating,createdAt})=>({_id,name,comment,rating,createdAt})),numReviews:visible.length,rating:visible.length?visible.reduce((n,r)=>n+r.rating,0)/visible.length:0}
}
exports.getProducts=async(req,res)=>{
 const filter={archived:{$ne:true}}
 if(req.query.keyword)filter.name=new RegExp(RegExp.escape(line(80).parse(req.query.keyword)),'i')
 if(req.query.category)filter.category=id.parse(req.query.category)
 const rows=await Product.find(filter).populate('category').sort({createdAt:-1}).lean()
 res.json(rows.map(p=>{const item=present(p);delete item.reviews;return item}))
}
exports.getProductById=async(req,res)=>{
 const p=found(await Product.findOne({_id:req.params.id,archived:{$ne:true}}).populate('category').lean())
 const u=await current(req)
 const canReview=!!(u&&!p.reviews?.some(r=>u._id.equals(r.user))&&await Order.exists({user:u._id,isDelivered:true,'orderItems.product':p._id}))
 res.json({...present(p),canReview})
}
async function save(req,res){
 const create=!req.params.id
 const data=(create?fields:fields.partial()).parse(req.body)
 await Product.db.transaction(async session=>{
 if(data.category)found(await Category.findOneAndUpdate({_id:data.category},{$set:{updatedAt:new Date()}},{session}))
 const p=create?new Product({user:req.user._id}):found(await Product.findById(req.params.id).session(session))
 if(!create&&data.stock!==undefined&&req.body.previousStock!==undefined&&p.stock!==req.body.previousStock)fail(409,'Stock changed. Refresh before editing.')
 p.set(data)
 if(p.originalPrice&&p.originalPrice<p.price)fail(400,'List price must cover the sale price')
 p.discountPercent=p.originalPrice?Math.round(100*(1-p.price/p.originalPrice)):0
 await p.save({session})
 return p
 }).then(p=>res.status(create?201:200).json(p))
}
exports.createProduct=exports.updateProduct=save
exports.deleteProduct=async(req,res)=>{found(await Product.findByIdAndUpdate(req.params.id,{archived:true}));res.json({ok:true})}
exports.getCategories=async(req,res)=>res.json(await Product.distinct('category',{archived:{$ne:true}}))
async function review(req,res){
 await Product.db.transaction(async session=>{
 const p=found(await Product.findById(req.params.id).session(session))
 if(req.params.review)found(p.reviews.id(req.params.review)).hidden=z.boolean().parse(req.body.hidden)
 else{
 if(!await Order.exists({user:req.user._id,isDelivered:true,'orderItems.product':p._id}).session(session))fail(403,'Delivery required')
 if(p.reviews.some(r=>r.user.equals(req.user._id)))fail(409,'Already reviewed')
 p.reviews.push({user:req.user._id,name:req.user.name,rating:z.int().min(1).max(5).parse(req.body.rating),comment:line(1200).parse(req.body.comment)})
 }
 const list=p.reviews.filter(r=>!r.hidden)
 p.numReviews=list.length
 p.rating=list.reduce((a,r)=>a+r.rating,0)/(list.length||1)
 await p.save({session})
 })
 res.json({ok:true})
}
exports.createProductReview=review
