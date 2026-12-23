const jwt=require('jsonwebtoken')
const User=require('../models/User')
const {fail,production}=require('../lib')
const options={httpOnly:true,secure:production,sameSite:'lax',path:'/api'}
const cookie=production?'__Secure-shop':'shop'
function profile({_id,name,email,isAdmin,verified,addresses,wishlist}){
 return {_id,name,email,isAdmin,verified:verified===true,addresses,wishlist}
}
function sign(res,user){
 const token=jwt.sign({id:String(user._id),version:user.version||0},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:'7d',audience:'shop-v2'})
 res.cookie(cookie,token,{...options,maxAge:604800000}).json(profile(user))
}
async function current(req){
 let data
 try{data=jwt.verify(req.cookies[cookie],process.env.JWT_SECRET,{algorithms:['HS256'],audience:'shop-v2'})}catch{return null}
 const user=await User.findById(data.id)
 return user&&!user.disabled&&user.verified!==false&&user.version===data.version ? user:null
}
async function protect(req,res,next){
 req.user=await current(req)
 if(!req.user)fail(401,'Please sign in again')
 next()
}
function isAdmin(req,res,next){if(!req.user?.isAdmin)fail(403,'Administrator access required');next()}
module.exports={protect,isAdmin,current,sign,profile,cookie,options}
