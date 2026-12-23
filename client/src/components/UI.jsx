import {Link} from 'react-router-dom'
import {Heart,ArrowUpRight,ChevronRight,X,Check,Columns2} from 'lucide-react'
import {useStore,useCart,media,money,stock} from '../config'
import {useRef,useEffect} from 'react'
export function Picture({src,alt='',...props}){return <img loading="lazy" width="400" height="400" {...props} src={media(src)} alt={alt} onError={e=>{e.currentTarget.src='/missing.svg'}}/>}
export function Load({result,children}){
 if(result.error)return <div className="empty"><p role="alert">{result.error}</p><button onClick={result.reload}>Retry</button></div>
 return result.data==null?<p className="empty" role="status">Loading…</p>:children(result.data)
}
export function Dialog({close,title,children,styleName=''}){
 const ref=useRef()
 useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[])
 return <dialog ref={ref} className={styleName} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div className="dialogin"><div className="row"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X/></button></div>{children}</div></dialog>
}
export function Heading({title,to='/shop',label='View all'}){return <div className="row heading"><h2>{title}</h2><Link to={to}>{label}<ChevronRight size={16}/></Link></div>}
export function Price({p}){return <div className="price">{money(p.price)} {p.originalPrice>p.price&&<del>{money(p.originalPrice)}</del>}</div>}
export function HeartButton({p}){
 const {user,wish}=useStore()
 const saved=!!user?.wishlist.includes(p._id)
 return <button className="icon heart" aria-label={saved?'Remove from wishlist':'Save to wishlist'} aria-pressed={saved} onClick={()=>wish(p._id)}><Heart fill={saved?'currentColor':'none'} size={19}/></button>
}
export function Grid({items,empty='No products found'}){
 const {change}=useCart(),{toggle,compare}=useStore()
 if(!items.length)return <div className="empty"><h3>{empty}</h3><Link className="pill outline" to="/shop">Browse shop <ArrowUpRight size={16}/></Link></div>
 return <div className="grid">{items.map(p=>{
 const url='/product/'+p._id
 return <article key={p._id} className="card">
 <Link to={url} className="photo"><Picture src={p.image} alt={p.name}/></Link>
 <HeartButton p={p}/>
 {!stock(p)?<span className="badge">Sold out</span>:p.originalPrice>p.price?<span className="badge sale">−{Math.round(100*(1-p.price/p.originalPrice))}%</span>:stock(p)<5?<span className="badge">Only {p.stock} left</span>:null}
 <div className="cardbody"><div className="row"><small>{p.brand}</small><button className="compare" aria-label="Compare" title="Compare" aria-pressed={compare.includes(p._id)} onClick={()=>toggle(p._id)}>{compare.includes(p._id)?<Check size={16}/>:<Columns2 size={16}/>}</button></div>
 <Link className="name" to={url}>{p.name}</Link><Price p={p}/>
 {p.variants?.length?<Link className="btn" to={url}>Select options</Link>:<button disabled={!stock(p)} onClick={()=>change(p)}>{stock(p)?'Add to Cart':'Out of stock'}</button>}</div>
 </article>
 })}</div>
}
