const Category=require('../models/category')
const Product=require('../models/product')
const {z,line,found,fail}=require('../lib')
const fields=z.object({name:line(70),image:require('./productController').image.or(z.literal('')).optional()})
exports.getCategories=async(req,res)=>res.json(await Category.find().sort({createdAt:1}))
exports.save=async(req,res)=>{
 const data=fields.parse(req.body)
 res.json(req.params.id?found(await Category.findByIdAndUpdate(req.params.id,data,{returnDocument:'after'})):await Category.create(data))
}
exports.remove=async(req,res)=>{
 await Category.db.transaction(async session=>{
 if(await Product.exists({category:req.params.id}).session(session))fail(409,'This category is still referenced')
 found(await Category.findByIdAndDelete(req.params.id,{session}))
 })
 res.json({ok:true})
}
