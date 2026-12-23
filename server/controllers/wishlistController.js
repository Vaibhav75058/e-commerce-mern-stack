const Product=require('../models/product')
const User=require('../models/User')
const {id,found}=require('../lib')
exports.getWishlist=async(req,res)=>res.json(await Product.find({_id:{$in:req.user.wishlist},archived:{$ne:true}}).populate('category'))
exports.addToWishlist=async(req,res)=>{
 const product=id.parse(req.body.productId)
 found(await Product.exists({_id:product,archived:{$ne:true}}))
 res.json((await User.findByIdAndUpdate(req.user._id,{$addToSet:{wishlist:product}},{returnDocument:'after'})).wishlist)
}
exports.removeWishlist=async(req,res)=>res.json((await User.findByIdAndUpdate(req.user._id,{$pull:{wishlist:id.parse(req.params.id)}},{returnDocument:'after'})).wishlist)
