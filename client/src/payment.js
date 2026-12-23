import {api,brand,script} from './config'
export async function openPayment(order,refresh,notify){
 try{
 if(!order.keyId?.startsWith('rzp_test_')||!order.providerOrder)throw Error('Test gateway unavailable')
 if(!window.Razorpay)await script('https://checkout.razorpay.com/v1/checkout.js')
 const widget=new window.Razorpay({key:order.keyId,order_id:order.providerOrder,currency:'INR',amount:order.totals.total,name:brand+' · TEST',theme:{color:'#202020'},retry:{enabled:false},
 handler:async data=>{
 try{await api('orders/'+order._id+'/verify','POST',data);notify('Test payment confirmed')}
 catch(e){notify(e.message)}finally{refresh()}
 },modal:{ondismiss:()=>{notify('Payment window closed. Check status or retry.');refresh()}}})
 widget.on('payment.failed',()=>{notify('Payment declined. Check your order status.');refresh()})
 widget.open()
 }catch(e){notify(e.message)}
}
