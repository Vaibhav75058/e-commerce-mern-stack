const Razorpay=require('razorpay')
const crypto=require('node:crypto')
const {fail}=require('./lib')
const env=process.env
const enabled=()=>/^rzp_test_[a-zA-Z0-9]+$/.test(env.RAZORPAY_KEY_ID)&&!!env.RAZORPAY_KEY_SECRET&&!!env.RAZORPAY_WEBHOOK_SECRET
function check(){if(!enabled())fail(503,'Test payments unavailable')}
function signature(input,provided,webhook=false){
 check()
 const expected=crypto.createHmac('sha256',webhook?env.RAZORPAY_WEBHOOK_SECRET:env.RAZORPAY_KEY_SECRET).update(input).digest()
 if(typeof provided!=='string'||!/^[a-f\d]{64}$/i.test(provided)||!crypto.timingSafeEqual(expected,Buffer.from(provided,'hex')))fail(400,'Invalid signature')
}
async function call(fn){
 check()
 const gateway=new Razorpay({key_id:env.RAZORPAY_KEY_ID,key_secret:env.RAZORPAY_KEY_SECRET})
 let timer
 try{return await Promise.race([fn(gateway),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),12000)})])}
 catch{fail(502,'Unable to confirm with Razorpay. Please check your order.')}
 finally{clearTimeout(timer)}
}
module.exports={enabled,check,signature,create:order=>call(g=>g.orders.create({receipt:String(order._id),amount:order.totals.total,currency:'INR'})),fetch:id=>call(g=>g.payments.fetch(id)),list:id=>call(g=>g.orders.fetchPayments(id))}
