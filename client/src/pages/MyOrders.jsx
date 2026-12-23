import {Link} from 'react-router-dom'
import {base,money,date,useLoad} from '../config'
import {Load,Picture} from '../components/UI'
export default function Orders(){
 const result=useLoad('orders/myorders')
 return <div className="wrap content narrow stack"><h1>My orders</h1><Load result={result}>{list=>list.length?list.map(o=><article key={o._id} className="panel stack">
 <div className="row"><small>{date(o.createdAt)} · #{o._id.slice(-6)}</small><strong>{o.status}</strong></div>
 <Link className="mini" to={'/order/'+o._id}><Picture src={o.orderItems[0]?.image}/>{o.orderItems[0]?.name}{o.orderItems.length>1?' + '+(o.orderItems.length-1):''}<strong>{money(o.totalPrice)}</strong></Link>
 <div className="row"><Link to={'/order/'+o._id}>Order details →</Link>{o.isDelivered&&<a href={base+'/orders/'+o._id+'/invoice'}>Download invoice</a>}</div>
 </article>):<Link to="/shop">No orders yet. Browse shop →</Link>}</Load></div>
}
