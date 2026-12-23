import {Routes,Route,Link,Navigate,useLocation} from 'react-router-dom'
import {useEffect,lazy,Suspense} from 'react'
import {useStore} from './config'
import Navbar,{Logo} from './components/Navbar'
import Home,{Shop,Lists} from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Account from './pages/Account'
import Product from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/MyOrders'
import Detail from './pages/OrderDetail'
import ChatBot from './components/ChatBot'
import './index.css'
import './App.css'
const Admin=lazy(()=>import('./pages/AdminDashboard'))
export default function App(){
 const loc=useLocation(),{user,compare}=useStore()
 const {pathname,search}=loc
 useEffect(()=>{if(loc.hash==='#categories')document.querySelector('#categories')?.scrollIntoView();else window.scrollTo(0,0)},[pathname,search,loc.hash])
 const guard=element=>user?element:<Navigate to="/login" replace state={{from:pathname+search}}/>
 return <>
 <Navbar/>
 <main key={pathname} className="page">
 <Routes>
 <Route path="/" element={<Home/>}/>
 <Route path="/shop" element={<Shop/>}/>
 {['login','verify','forgot-password','reset-password','resend'].map(p=><Route key={p} path={'/'+p} element={<Login mode={p}/>}/>)}
 <Route path="/register" element={<Register/>}/>
 <Route path="/product/:id" element={<Product/>}/>
 <Route path="/cart" element={<Cart/>}/>
 <Route path="/compare" element={<Lists/>}/>
 <Route path="/wishlist" element={guard(<Lists wishlist/>)}/>
 <Route path="/checkout" element={guard(<Checkout/>)}/>
 <Route path="/account" element={guard(<Account/>)}/>
 <Route path="/support" element={guard(<Account support/>)}/>
 <Route path="/myorders" element={guard(<Orders/>)}/>
 <Route path="/order/:id" element={guard(<Detail/>)}/>
 <Route path="/admin" element={guard(user?.isAdmin?<Suspense fallback={<p className="empty">Opening admin…</p>}><Admin/></Suspense>:<Navigate to="/"/>)}/>
 <Route path="*" element={<div className="empty"><h1>Page not found</h1><Link to="/">Return home</Link></div>}/>
 </Routes>
 </main>
 <footer><div className="wrap row"><Logo/><Link to="/shop">Shop</Link><Link to="/compare">Compare ({compare.length})</Link><Link to="/wishlist">Wishlist</Link><Link to="/account">Account</Link><Link to="/support">Support</Link></div></footer>
 {!['/admin','/checkout'].includes(pathname)&&<ChatBot key={user?._id||'guest'}/>}
 </>
}
