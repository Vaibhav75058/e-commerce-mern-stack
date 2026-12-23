import {useState,useEffect,useRef} from 'react'
import {Link,useParams} from 'react-router-dom'
import {ZoomIn,Truck,Star} from 'lucide-react'
import {useCart,useStore,stock,useLoad,api,save,read} from '../config'
import {Dialog,Picture,Price,Load,Grid,Heading,HeartButton} from '../components/UI'
import {Recent} from './Home'
export default function Product(){
 const {id}=useParams(),result=useLoad('products/'+id)
 return <Load result={result}>{p=><Detail p={p} reload={result.reload}/>}</Load>
}
function Detail({p,reload}){
 const {change}=useCart(),{toggle,compare,products,notify,refresh}=useStore()
 const [active,select]=useState(0),[zoom,show]=useState(false),[variant,pick]=useState('')
 const start=useRef()
 const photos=[p.image,...(p.gallery||[])]
 const related=products.filter(x=>x.category?._id===p.category?._id&&x._id!==p._id).slice(0,4)
 useEffect(()=>{save('recent',[p._id,...read('recent').filter(k=>k!==p._id)].slice(0,12))},[p._id])
 async function review(e){
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target))
 try{await api('products/'+p._id+'/reviews','POST',{...data,rating:Number(data.rating)});reload();refresh();notify('Review published')}catch(err){notify(err.message)}
 }
 return <div className="wrap content product">
 <div className="crumb"><Link to="/shop">Shop</Link> / <Link to={'/shop?category='+p.category?._id}>{p.category?.name}</Link></div>
 <div className="split"><div>
 <button className="gallery" aria-label="Zoom image" onClick={()=>show(true)} onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-start.current;if(Math.abs(d)>35)select((active+photos.length+(d<0?1:-1))%photos.length)}}><Picture src={photos[active]} alt={p.name}/><ZoomIn/></button>
 {photos.length>1&&<div className="thumbs">{photos.map((img,i)=><button aria-label={'Photo '+(i+1)} key={i} aria-pressed={active===i} onClick={()=>select(i)}><Picture src={img}/></button>)}</div>}
 {zoom&&<Dialog title={p.name} close={()=>show(false)} styleName="zoom"><Picture src={photos[active]} alt={p.name}/></Dialog>}
 </div><div className="stack info">
 <div className="row"><small>{p.brand}</small><HeartButton p={p}/></div>
 <h1>{p.name}</h1><Price p={p}/>
 <p>{p.description}</p>{p.offers?.map(o=><small key={o}>{o}</small>)}
 <div className="line"><Truck size={19}/>{stock(p)?p.stock+' in stock':'Out of stock'}{p.deliveryDays?' · Delivery in '+p.deliveryDays:''}</div>
 {p.variants?.length>0&&<label>Choose an option<select value={variant} onChange={e=>pick(e.target.value)}><option value="">Select</option>{p.variants.map(v=><option key={v}>{v}</option>)}</select></label>}
 <div className="purchase"><button disabled={!stock(p)||(p.variants?.length>0&&!variant)} onClick={()=>change(p,1,variant)}>Add to Cart</button><Link className="btn outline" to="/cart">View cart</Link></div>
 <button className="plain" onClick={()=>toggle(p._id)}>{compare.includes(p._id)?'Remove from comparison':'Add to compare'}</button>
 </div></div>
 <section className="stack"><h2>Reviews {p.numReviews>0&&'· '+p.rating.toFixed(1)+' / 5'}</h2>
 {!p.numReviews&&<p>No reviews yet. Buyers can review after delivery.</p>}
 {p.reviews.map(r=><div key={r._id}><div className="line"><Star size={16}/>{r.rating} · {r.name}</div><p>{r.comment}</p></div>)}
 {p.canReview&&<form className="panel stack" onSubmit={review}><label>Your rating<select name="rating">{[5,4,3,2,1].map(n=><option key={n}>{n}</option>)}</select></label><label>Your review<textarea required maxLength="1200" name="comment"/></label><button>Publish review</button></form>}</section>
 {related.length>0&&<section><Heading title="You may also like"/><Grid items={related}/></section>}<Recent omit={p._id}/></div>
}
