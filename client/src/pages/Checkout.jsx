import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {api,useCart,useStore,money} from '../config'
import {AddressFields} from './Account'
import {Summary} from './Cart'
import {Picture} from '../components/UI'
import {openPayment} from '../payment'
export default function Checkout(){
 const {cart,clear}=useCart(),{user,config,setUser,refresh,notify}=useStore(),nav=useNavigate()
 const [address,pick]=useState(user.addresses[0]?._id||''),[method,pay]=useState('COD')
 const [busy,wait]=useState(false),[error,fail]=useState('')
 const saved=user.addresses.find(a=>a._id===address)
 async function submit(form,t,payload){
 if(!t||busy)return
 const data=Object.fromEntries(new FormData(form))
 const {save,...shippingAddress}=data
 const body={...payload,method,shippingAddress,expectedTotal:t.total}
 const key='checkout:'+user._id
 const requestId=sessionStorage.getItem(key)||crypto.randomUUID()
 sessionStorage.setItem(key,requestId)
 wait(true);fail('')
 try{
 const order=await api('orders','POST',{...body,requestId})
 sessionStorage.removeItem(key);sessionStorage.removeItem('coupon')
 if(save)try{setUser({...user,addresses:await api('address','POST',shippingAddress)})}catch{notify('Order placed. Address could not be saved.')}
 clear();refresh();nav('/order/'+order._id,{replace:true})
 if(order.keyId)openPayment(order,()=>window.dispatchEvent(new Event('payment')),notify)
 }catch(err){if(err.message.includes('used already'))sessionStorage.removeItem(key);fail(err.message);wait(false)}
 }
 if(!cart.length)return <div className="empty"><Link to="/shop">Return to shop</Link></div>
 return <div className="wrap content"><h1>Checkout</h1>
 <div className="split checkout"><div className="stack"><h2>Delivery details</h2>
 {user.addresses.length>0&&<label>Saved address<select onChange={e=>pick(e.target.value)} value={address}><option value="">Use new address</option>{user.addresses.map(a=><option key={a._id} value={a._id}>{a.flat}, {a.city}</option>)}</select></label>}
 <form id="shipping" key={address} className="stack" onSubmit={e=>e.preventDefault()}><AddressFields item={saved}/>{!saved&&<label className="check"><input type="checkbox" name="save"/>Save address to my account</label>}</form>
 <h2>Payment</h2>
 {['COD',...(config.online?['Razorpay Test']:[])].map(m=><label className="panel check" key={m}><input type="radio" checked={m===method} onChange={()=>pay(m)}/>{m==='COD'?'Cash on delivery':m+' · No real charges'}</label>)}</div>
 <aside className="panel stack"><div className="row"><h2>Your order</h2><Link to="/cart">Edit</Link></div>
 {cart.map(i=><div className="mini" key={i.key}><Picture src={i.image}/><span>{i.name} {i.variant} × {i.qty}</span><strong>{money(i.qty*i.price)}</strong></div>)}
 <Summary>{(t,payload)=><>{error&&<p role="alert" className="error">{error}</p>}<button disabled={!t||busy} onClick={()=>{const form=document.getElementById('shipping');if(form.reportValidity())submit(form,t,payload)}}>{busy?'Placing order…':method==='COD'?'Place order':'Continue to test payment'}</button></>}</Summary>
 </aside></div></div>
}
