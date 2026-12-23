const express=require('express')
const mongoose=require('mongoose')
const {origin,limit,fail,z,production}=require('./lib')
const {Audit}=require('./models/Store')
const app=express()
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1)
app.use(require('helmet')({crossOriginResourcePolicy:{policy:'same-site'}}))
app.get(['/','/health'],(req,res)=>{
 const ok=mongoose.connection.readyState===1
 res.status(ok?200:503).json({ok})
})
app.post('/api/payments/webhook',express.raw({type:'application/json',limit:'256kb'}),require('./controllers/orderController').webhook)
app.use(require('cors')({origin,credentials:true,allowedHeaders:['Content-Type','X-Shop-Request'],methods:['GET','POST','PUT','DELETE']}))
app.use('/api',limit(360),require('cookie-parser')(),(req,res,next)=>{
 res.set('Cache-Control','no-store')
 if(!['GET','HEAD'].includes(req.method)){
 if(req.get('Origin')!==origin||req.get('X-Shop-Request')!=='1')fail(403,'Request origin denied')
 res.on('finish',()=>{
 if(req.user?.isAdmin&&res.statusCode<400)Audit.create({actor:req.user.name,action:req.method+' '+req.originalUrl.split('?')[0].slice(0,200)}).catch(()=>console.warn('Audit entry failed'))
 })
 }
 next()
},express.json({limit:'64kb'}),(req,res,next)=>{req.body??={};next()})
app.get('/api/config',(req,res)=>res.json({online:require('./payments').enabled(),google:process.env.GOOGLE_CLIENT_ID||'',shipping:process.env.SHIPPING_PAISE?Number(process.env.SHIPPING_PAISE):null,free:Number(process.env.FREE_SHIPPING_PAISE)||0,demo:!production&&!process.env.SHIPPING_PAISE}))
for(const name of ['auth','product','order','user','address','wishlist','category','chat']){
 const path={product:'products',order:'orders',user:'users',category:'categories'}[name]||name
 app.use('/api/'+path,require('./routes/'+name+'Routes'))
}
app.use('/api',require('./routes/store'))
app.use((req,res)=>res.status(404).json({message:'Endpoint not found'}))
app.use((err,req,res,next)=>{
 if(res.headersSent)return next(err)
 if(err.public)return res.status(err.status).json({message:err.message})
 if(err.code===11000||err.name==='VersionError')return res.status(409).json({message:'Record already exists or changed. Refresh and try again.'})
 if(err instanceof z.ZodError||['ValidationError','CastError','MulterError','SyntaxError'].includes(err.name)||err.status===413)return res.status(400).json({message:'Check '+(err.issues?.[0]?.path.join(' ')||'your input')+' and try again.'})
 console.error('Request failed',err.name)
 res.status(500).json({message:'Unable to complete this request. Please try later.'})
})
module.exports=app
