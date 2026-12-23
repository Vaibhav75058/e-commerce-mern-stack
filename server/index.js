require('dotenv').config({path:require('path').join(__dirname,'.env'),quiet:true})
const {origin,production}=require('./lib')
async function start(){
 if(!process.env.JWT_SECRET || (production && (process.env.JWT_SECRET.length<32 || !origin.startsWith('https://') || new URL(origin).origin!==origin)))throw Error('Invalid environment')
 await require('./config/db')()
 const app=require('./app')
 await require('./models/Order').init()
 const server=app.listen(process.env.PORT||5000,()=>console.log('Shop API ready'))
 const timer=setInterval(()=>require('./controllers/orderController').reconcile().catch(()=>console.warn('Reconciliation deferred')),60000)
 process.on('SIGTERM',()=>{clearInterval(timer);server.close(()=>require('mongoose').disconnect())})
}
start().catch(()=>{console.error('Startup failed. Check server environment, database access and indexes.');process.exit(1)})
