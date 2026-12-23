import {Link,useParams} from 'react-router-dom'
import {useEffect,useState} from 'react'
import {api,base,money,date,useLoad,useStore} from '../config'
import {Picture,Load} from '../components/UI'
import {Totals} from './Cart'
import {openPayment} from '../payment'
const transitions={Processing:'Packed',Packed:'Shipped',Shipped:'Out for Delivery','Out for Delivery':'Delivered'}
export default function Detail(){
 const {id}=useParams()
 const result=useLoad('orders/'+id)
 return <Load result={result}>{order=><Order o={order} reload={result.reload}/>}</Load>
}
function Order({o,reload}){
 const {user,notify,refresh}=useStore()
 const [busy,wait]=useState(false)
 const path='orders/'+o._id
 const next=transitions[o.status]
 const owner=o.user===user._id
 useEffect(()=>{
 window.addEventListener('payment',reload)
 const t=o.paymentStatus==='Pending'?setInterval(reload,15000):null
 return ()=>{window.removeEventListener('payment',reload);clearInterval(t)}
 },[reload,o.paymentStatus])
 async function act(action,body){
 wait(true)
 try{await api(path+'/'+action,action==='refresh'?'POST':'PUT',body);reload();refresh()}catch(e){notify(e.message)}finally{wait(false)}
 }
 const a=o.shippingAddress
 return <div className="wrap content"><div className="row"><h1>Order #{o._id.slice(-6)}</h1><Link to={user.isAdmin?'/admin?tab=Orders':'/myorders'}>All orders</Link></div>
 <div className="split checkout"><div className="stack">
 <h2>{o.status}</h2><div className="timeline">{(o.timeline?.length?o.timeline:[{status:o.status,at:o.deliveredAt||o.createdAt}]).map((entry,i)=><div className="row" key={i}>{entry.status}<small>{date(entry.at)}</small></div>)}</div>
 {o.tracking?.number&&<p>{o.tracking.carrier} · {o.tracking.number} {o.tracking.url&&<a target="_blank" rel="noreferrer" href={o.tracking.url}>Track parcel ↗</a>}</p>}
 <h2>Deliver to</h2><p>{[a.fullName,a.address,a.city,a.state,a.pincode,a.phone].filter(Boolean).join(', ')}</p>
 {user.isAdmin&&next&&<form key={next} className="panel stack" onSubmit={e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.target));act('status',{status:next,tracking:values,collected:!!values.collected})}}>
 {next==='Shipped'&&<><label>Carrier<input required name="carrier"/></label><label>Tracking number<input required name="number"/></label><label>Tracking URL<input name="url" type="url" placeholder="https://"/></label></>}
 {next==='Delivered'&&!o.isPaid&&<label className="check"><input type="checkbox" required name="collected"/>Payment collected</label>}
 <button disabled={busy}>Mark {next}</button></form>}
 </div>
 <aside className="panel stack"><h2>Order summary</h2>
 {o.orderItems.map(i=><div key={i._id} className="mini"><Picture src={i.image}/>{i.name} {i.variant} × {i.qty}<strong>{money(i.price*i.qty)}</strong></div>)}
 {o.totals?.total!=null?<Totals totals={o.totals}/>:<strong>Total {money(o.totalPrice)}</strong>}
 <p>{o.method} · {o.paymentStatus||(o.isPaid?'Paid':'Payment unconfirmed')}</p>
 {o.paymentStatus==='Pending'&&<><p>Reserved until {new Date(o.expiresAt).toLocaleTimeString()}</p><button disabled={busy} onClick={()=>act('refresh',{})}>Check payment</button>{o.keyId&&owner&&<button onClick={()=>openPayment(o,reload,notify)}>Retry test payment</button>}</>}
 {o.isDelivered?<a className="btn" href={base+'/'+path+'/invoice'}>Download invoice</a>:!o.isPaid&&['Processing','Awaiting payment'].includes(o.status)&&<button className="outline" disabled={busy} onClick={()=>confirm('Cancel this order?')&&act('cancel',{})}>Cancel order</button>}
 {o.status==='Cancelled'&&<Link to="/shop">Shop again</Link>}
 </aside></div></div>
}
