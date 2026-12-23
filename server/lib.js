const {z}=require('zod')
const fail=(status,message)=>{throw Object.assign(new Error(message),{status,public:true})}
const id=z.string().regex(/^[a-f\d]{24}$/i)
const line=(limit=120)=>z.string().trim().min(1).max(limit)
const address=z.object({fullName:line(90),phone:z.string().regex(/^[6-9]\d{9}$/),flat:line(),area:line(),city:line(70),state:line(70),pincode:z.string().regex(/^[1-9]\d{5}$/),type:line(20).optional()})
const origin=process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const production=process.env.NODE_ENV==='production'
const brand=process.env.BRAND_NAME || 'ShopEase'
const found=(x)=>x||fail(404,'Record not found')
const limit=(max,windowMs=60000)=>require('express-rate-limit').rateLimit({windowMs,max,standardHeaders:'draft-8',legacyHeaders:false,message:{message:'Too many requests. Please try again later.'}})
module.exports={z,id,line,fail,origin,production,found,address,brand,limit}
