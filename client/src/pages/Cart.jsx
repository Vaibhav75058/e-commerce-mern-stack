import {Link} from 'react-router-dom'
import {Trash2} from 'lucide-react'
import {useState,useEffect} from 'react'
import {money,useCart,useStore,stock,api} from '../config'
import {Picture} from '../components/UI'
export default function Cart(){
 const {cart,change,remove,clear}=useCart()
 const valid=cart.every(i=>stock(i)>=i.qty&&(!i.variants?.length||i.variants.includes(i.variant)))
 return <div className="wrap content"><div className="row"><h1>Shopping cart</h1>{cart.length>0&&<button className="plain" onClick={()=>confirm('Clear cart?')&&clear()}>Clear cart</button>}</div>
 {cart.length?<div className="split checkout"><div>{cart.map(i=><article className="cartline" key={i.key}>
 <Picture src={i.image} alt={i.name}/><div className="stack"><Link to={'/product/'+i._id}>{i.name||'No longer available'} {i.variant}</Link><div className="step"><button aria-label="Decrease" onClick={()=>change(i,-1,i.variant)}>−</button>{i.qty}<button aria-label="Increase" disabled={i.qty>=stock(i)} onClick={()=>change(i,1,i.variant)}>+</button></div></div>
 <div className="stack"><strong>{money((i.price||0)*i.qty)}</strong><button className="icon" aria-label="Remove item" onClick={()=>remove(i.key)}><Trash2 size={17}/></button></div></article>)}</div>
 <aside className="panel stack"><h2>Order summary</h2><Summary>{totals=>valid&&totals?<Link className="btn" to="/checkout">Checkout</Link>:!valid?<p>Update unavailable items before checkout.</p>:null}</Summary></aside></div>:<div className="empty"><h2>Your cart is empty</h2><Link to="/shop" className="pill">Start shopping</Link></div>}</div>
}
export function Summary({children}){
 const {user,config}=useStore(),{cart}=useCart()
 const [code,apply]=useState(()=>sessionStorage.getItem('coupon')||''),[input,set]=useState(code)
 const [quote,update]=useState({}),[attempt,retry]=useState(0)
 const payload=JSON.stringify({orderItems:cart.map(i=>({product:i._id,qty:i.qty,variant:i.variant})),code})
 useEffect(()=>{
 let active=true
 if(JSON.parse(payload).orderItems.length===0)return
 api('orders/quote','POST',JSON.parse(payload)).then(t=>{if(active)update({payload,t})}).catch(err=>{if(active)update({payload,error:err.message})})
 return ()=>{active=false}
 },[payload,attempt])
 const t=quote.payload===payload?quote.t:null
 function coupon(value){apply(value);set(value);sessionStorage.setItem('coupon',value);retry(n=>n+1)}
 return <>
 <div className="row"><input aria-label="Coupon" placeholder="Coupon code" value={input} onChange={e=>set(e.target.value.toUpperCase())}/><button type="button" className="outline" onClick={()=>coupon(input.trim())}>Apply</button></div>
 {code&&<button type="button" className="plain" onClick={()=>coupon('')}>Remove {code} ×</button>}
 {t?<Totals totals={t}/>:quote.payload===payload&&quote.error?<><p className="error" role="alert">{quote.error}</p><button type="button" onClick={()=>retry(n=>n+1)}>Retry</button></>:<small>Calculating totals…</small>}
 {config.demo&&<small>Local preview · Shipping and tax rates unconfigured.</small>}
 {children(t,JSON.parse(payload),user)}</>
}
export function Totals({totals:t}){
 return <div className="totals">{[['Subtotal',t.subtotal],['Discount',-t.discount],['Shipping',t.shipping],['Additional tax',t.tax],['Total',t.total]].map(([k,v])=><div key={k} className="row"><span>{k}</span>{money((v||0)/100)}</div>)}</div>
}
