import {Link,NavLink,useNavigate} from 'react-router-dom'
import {Heart,ShoppingBag,Menu,UserRound,Search,ChevronDown,ArrowUpRight,Truck} from 'lucide-react'
import {useCart,useStore,brand,money} from '../config'
import {useState} from 'react'
import {Dialog,Picture} from './UI'
export function Logo(){return <Link to="/" className="logo"><ShoppingBag size={29} strokeWidth={1.6}/>{brand}</Link>}
export default function Navbar(){
 const {count}=useCart(),{user,products,categories,config,compare}=useStore()
 const [menu,set]=useState(''),[term,search]=useState('')
 const nav=useNavigate()
 const cats=categories.filter(c=>products.some(p=>p.category?._id===c._id))
 const links=<><NavLink to="/">Home</NavLink><NavLink to="/shop">Shop</NavLink><button className="plain" onClick={()=>set('Categories')}>Categories <ChevronDown size={15}/></button><NavLink to="/myorders">Orders</NavLink>{user?.isAdmin?<NavLink to="/admin">Admin</NavLink>:<NavLink to="/support">Support</NavLink>}</>
 return <>
 <div className="strip"><Truck size={15}/>{config.free?'Free shipping on orders of '+money(config.free/100)+' or more':config.shipping!=null?'Shipping '+money(config.shipping/100)+' per order':'Cash on delivery available'}<span>·</span><Link to="/myorders">Track order</Link></div>
 <header><div className="wrap nav">
 <button className="icon mobile" aria-label="Menu" onClick={()=>set('Menu')}><Menu/></button><Logo/>
 <nav>{links}</nav>
 <div className="icons">
 <button aria-label="Search" className="icon" onClick={()=>set('Search')}><Search/></button>
 <Link className="icon" aria-label="Account" to={user?'/account':'/login'}><UserRound/></Link>
 <Link className="icon" aria-label="Wishlist" to="/wishlist"><Heart/></Link>
 <Link className="icon" aria-label={'Cart, '+count+' items'} to="/cart"><ShoppingBag/><b>{count}</b></Link>
 </div></div></header>
 {menu&&<Dialog title={menu} close={()=>set('')} styleName="menu"><div className="stack" onClick={e=>{if(e.target.closest('a'))set('')}}>
 {menu==='Menu'?<>{links}<Link to="/compare">Compare ({compare.length})</Link></>:menu==='Categories'?cats.map(c=><Link className="row" key={c._id} to={'/shop?category='+c._id}>{c.name}<ArrowUpRight size={18}/></Link>):<>
 <form className="row" onSubmit={e=>{e.preventDefault();nav('/shop?q='+encodeURIComponent(term.trim()));set('')}}><input aria-label="Find products" autoFocus placeholder="Search the collection" value={term} onChange={e=>search(e.target.value)}/><button>Search</button></form>
 {products.filter(p=>(p.name+' '+p.brand+' '+p.category?.name).toLowerCase().includes(term.toLowerCase())).slice(0,5).map(p=><Link className="mini" to={'/product/'+p._id} key={p._id}><Picture src={p.image}/>{p.name}<strong>{money(p.price)}</strong></Link>)}</>}
 </div></Dialog>}
 </>
}
