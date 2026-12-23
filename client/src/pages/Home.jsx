import {Link,useSearchParams,Navigate} from 'react-router-dom'
import {ArrowUpRight,ArrowRight} from 'lucide-react'
import {useStore,stock,read,money} from '../config'
import {Grid,Heading,Picture} from '../components/UI'
function artwork(c,p){
 const name=c.name.toLowerCase()
 const key=['electronics','fashion','home','beauty','sports','toys'].find(t=>name.startsWith(t))
 if(c.image?.startsWith('/api/'))return c.image
 return key?'/studio/'+key+'.webp':c.image||p.image
}
export default function Home(){
 const {categories,products}=useStore()
 const [params]=useSearchParams()
 const category=params.get('category')
 if(category)return <Navigate replace to={'/shop?category='+(categories.find(c=>c.name===category)?._id||encodeURIComponent(category))}/>
 const tiles=categories.map(c=>({c,list:products.filter(p=>p.category?._id===c._id&&stock(p))})).filter(t=>t.list.length)
 return <>
 <section className="hero">
 <img src="/studio/hero.webp" width="1980" height="790" alt="" fetchPriority="high"/>
 <div className="wrap"><div className="herocopy"><span className="eyebrow">The everyday edit</span>
 <h1>Discover products<br/>that elevate your life.</h1>
 <p>Explore our collection of everyday essentials,<br className="desktop"/> from personal tech to home and style.</p>
 <div className="actions"><Link to="/shop" className="pill">Shop now <ArrowRight size={17}/></Link>{tiles.length>0&&<a className="pill outline" href="#categories">Browse categories</a>}</div></div></div>
 </section>
 <div className="wrap home">
 {tiles.length>0&&<section id="categories"><Heading title="Shop by Category"/><div className="tiles">{tiles.map(({c,list})=><Link key={c._id} className="tile" to={'/shop?category='+c._id}>
 <Picture src={artwork(c,list[0])}/><h3>{c.name}</h3><span>From {money(Math.min(...list.map(p=>p.price)))}</span><i><ArrowUpRight size={20}/></i>
 </Link>)}</div></section>}
 <section><Heading title="Featured Products"/><Grid items={products.filter(stock).slice(0,8)}/></section>
 <Recent/>
 </div></>
}
export function Recent({omit}){
 const {products}=useStore()
 const recent=read('recent').filter(id=>id!==omit).map(id=>products.find(p=>p._id===id)).filter(Boolean).slice(0,4)
 return recent.length?<section><Heading title="Recently viewed"/><Grid items={recent}/></section>:null
}
export function Shop(){
 const {products,categories,compare}=useStore()
 const [params,set]=useSearchParams()
 const field=k=>({value:params.get(k)||'',onChange:e=>patch(k,e.target.value)})
 function patch(k,v){
 const next=new URLSearchParams(params)
 if(k!=='page')next.delete('page')
 if(v)next.set(k,v);else next.delete(k)
 set(next,{replace:k==='q'||k==='max'})
 }
 const q=field('q').value.toLowerCase().trim(),sort=field('sort').value
 const list=products.filter(p=>(!params.get('category')||p.category?._id===params.get('category'))&&(!params.get('max')||p.price<=Number(params.get('max')))&&(!params.get('stock')||stock(p))&&(p.name+' '+p.brand+' '+p.category?.name).toLowerCase().includes(q))
 if(sort)list.sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:b.rating-a.rating)
 const pages=Math.ceil(list.length/12),page=Math.max(1,Math.min(pages,parseInt(params.get('page'))||1))
 return <div className="wrap content"><div className="row"><h1>Shop</h1><Link to="/compare">Compare ({compare.length})</Link></div>
 <div className="filters"><input aria-label="Search products" placeholder="Search products" {...field('q')}/><select aria-label="Category" {...field('category')}><option value="">All categories</option>{categories.map(c=><option value={c._id} key={c._id}>{c.name}</option>)}</select>
 <input aria-label="Maximum price" type="number" min="0" placeholder="Max ₹" {...field('max')}/>
 <select aria-label="Sort by" {...field('sort')}><option value="">Newest first</option><option value="low">Price ↑</option><option value="high">Price ↓</option><option value="rating">Top rated</option></select></div>
 <div className="row filterrow"><small>{list.length} products</small><label className="check"><input type="checkbox" checked={!!params.get('stock')} onChange={e=>patch('stock',e.target.checked?'1':'')}/>In stock</label><button className="plain" onClick={()=>set({})}>Reset filters</button></div>
 <Grid items={list.slice((page-1)*12,page*12)}/>
 {pages>1&&<div className="pagination"><button disabled={page<=1} onClick={()=>patch('page',page-1)}>Previous</button>{page} / {pages}<button disabled={page>=pages} onClick={()=>patch('page',page+1)}>Next</button></div>}</div>
}
export function Lists({wishlist}){
 const {user,products,compare}=useStore()
 const items=products.filter(p=>(wishlist?user.wishlist:compare).includes(p._id))
 return <div className="wrap content"><h1>{wishlist?'Wishlist':'Compare products'}</h1>
 <Grid items={items} empty={wishlist?'Save your favourites here':'Select the compare icon on a product to add it here'}/>
 {!wishlist&&items.length>0&&<div className="table"><table><thead><tr><th>Details</th>{items.map(p=><th key={p._id}>{p.name}</th>)}</tr></thead><tbody>{['brand','description','stock','deliveryDays','rating'].map(k=><tr key={k}><th>{k==='deliveryDays'?'Delivery':k}</th>{items.map(p=><td key={p._id}>{k==='stock'?stock(p):k==='rating'?p.numReviews?p.rating.toFixed(1):'Unrated':p[k]||'—'}</td>)}</tr>)}</tbody></table></div>}</div>
}
