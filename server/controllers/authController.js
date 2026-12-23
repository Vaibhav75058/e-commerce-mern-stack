const User=require('../models/User')
const {z,line,origin,brand,fail}=require('../lib')
const {profile,sign,cookie,options,current}=require('../middleware/authMiddleware')
const crypto=require('node:crypto')
const bcrypt=require('bcryptjs')
const mail=require('nodemailer')
const emailSchema=z.email().max(254).toLowerCase()
const password=linePassword()
function linePassword(){return z.string().min(10).max(72).refine(v=>Buffer.byteLength(v)<=72&&!!v.trim())}
const digest=value=>crypto.createHash('sha256').update(value).digest('hex')
const query=email=>({email:new RegExp('^'+RegExp.escape(emailSchema.parse(email.trim()))+'$','i')})
const env=process.env
function configured(){return ['SMTP_HOST','SMTP_USER','SMTP_PASS','MAIL_FROM'].every(k=>env[k])}
async function send(req,user,kind){
 if(!user||user.disabled||kind==='verify'&&user.verified===true)return
 const token=crypto.randomBytes(32).toString('hex')
 const sent=kind+'Sent'
 const update=await User.updateOne({_id:user._id,$or:[{[sent]:{$exists:false}},{[sent]:{$lt:new Date(Date.now()-60000)}}]},{$set:{[sent]:new Date(),[kind+'Hash']:digest(token),[kind+'Until']:new Date(Date.now()+900000)}})
 if(!update.modifiedCount)return
 const port=Number(env.SMTP_PORT||587)
 const transport=req.app.locals.mail || mail.createTransport({host:env.SMTP_HOST,port,secure:port===465,requireTLS:true,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS},connectionTimeout:8000,socketTimeout:12000})
 const action=kind==='verify'?'Verify email':'Reset password'
 await transport.sendMail({from:env.MAIL_FROM,to:user.email,subject:brand+' · '+action,text:action+' within 15 minutes at '+origin+'/'+(kind==='verify'?'verify':'reset-password')+'#'+token+'\nIgnore this email if you did not request it.'})
}
exports.registerUser=async(req,res)=>{
 const data=z.object({name:line(80),email:emailSchema,password}).parse(req.body)
 if(await User.exists(query(data.email)))fail(409,'Account already exists. Sign in or request a new link.')
 const user=await User.create({...data,verified:false})
 let sent=!!(configured()||req.app.locals.mail)
 if(sent)try{await send(req,user,'verify')}catch{sent=false}
 res.status(201).json({message:sent?'Check your inbox to verify your email.':'Account saved. Email delivery is unavailable. Request a new link when it is restored.'})
}
exports.loginUser=async(req,res)=>{
 const data=z.object({email:emailSchema,password:z.string().min(1).max(256)}).parse(req.body)
 const user=await User.findOne(query(data.email)).select('+password')
 if(!user||user.disabled||!await user.matchPassword(data.password))fail(401,'Invalid email or password')
 if(user.verified===false)fail(403,'Verify your email first. Request a new link below.')
 sign(res,user)
}
exports.requestLink=kind=>async(req,res)=>{
 const email=emailSchema.parse(req.body.email)
 if(!configured()&&!req.app.locals.mail)fail(503,'Email delivery is unavailable. Please try later.')
 const user=await User.findOne(query(email))
 send(req,user,kind).catch(()=>console.warn('Mail delivery failed'))
 res.json({message:'If eligible, you will receive a link valid for 15 minutes. Check your inbox.'})
}
exports.consume=kind=>async(req,res)=>{
 const hash=digest(z.string().regex(/^[a-f0-9]{64}$/).parse(req.body.token))
 const set={verified:true}
 if(kind==='reset')set.password=await bcrypt.hash(password.parse(req.body.password),12)
 const user=await User.findOneAndUpdate({[kind+'Hash']:hash,[kind+'Until']:{$gt:new Date()},disabled:{$ne:true}},{$set:set,$unset:{verifyHash:1,resetHash:1,resetPasswordOTP:1,resetPasswordOTPExpires:1},$inc:{version:1}})
 if(!user)fail(400,'This link is invalid or expired. Request another one.')
 res.json({message:'Success. Sign in to continue.'})
}
exports.session=async(req,res)=>{const user=await current(req);res.json(user?profile(user):null)}
exports.logout=async(req,res)=>{
 const user=await current(req)
 if(user)await User.updateOne({_id:user._id},{$inc:{version:1}})
 res.clearCookie(cookie,options).json({ok:true})
}
exports.update=async(req,res)=>{req.user.name=line(80).parse(req.body.name);await req.user.save();res.json(profile(req.user))}
exports.google=async(req,res)=>{
 if(!env.GOOGLE_CLIENT_ID)fail(503,'Google sign-in unavailable')
 const {OAuth2Client}=require('google-auth-library')
 const ticket=await new OAuth2Client().verifyIdToken({idToken:line(5000).parse(req.body.credential),audience:env.GOOGLE_CLIENT_ID}).catch(()=>fail(401,'Sign-in failed'))
 const {email,email_verified,sub,name}=ticket.getPayload()
 if(!email_verified||!sub)fail(403,'Verified email required')
 let user=await User.findOne(query(email)).select('+googleId')
 if(user&&(user.disabled||user.googleId!==sub))fail(403,'Please use your existing sign-in method')
 if(!user)user=await User.create({email:email.toLowerCase(),googleId:sub,name:line(80).parse(name),verified:true,password:crypto.randomBytes(32).toString('hex')})
 sign(res,user)
}
