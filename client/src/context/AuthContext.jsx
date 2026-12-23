import {useEffect,useState,useRef} from 'react'
import {api,Store,useLoad,read,save,brand} from '../config'
import {useLocation,useNavigate} from 'react-router-dom'
export function AuthProvider({children}){
 const [user,setUser]=useState(),[toast,setToast]=useState(''),[failure,setFailure]=useState(false)
 const catalog=useLoad('products'),categories=useLoad('categories'),settings=useLoad('config')
 const [compare,setCompare]=useState(()=>read('compare'))
 const timer=useRef(),navigate=useNavigate(),location=useLocation()
 function notify(text){setToast(text);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),3300)}
 useEffect(()=>{
 document.title=brand
 localStorage.removeItem('user')
 let active=true
 api('auth/session').then(data=>{if(active)setUser(data)}).catch(()=>{if(active)setFailure(true)})
 const expired=()=>{setUser(null);notify('Session expired. Please sign in again.')}
 window.addEventListener('expired',expired)
 return ()=>{active=false;window.removeEventListener('expired',expired)}
 },[])
 async function logout(){try{await api('auth/logout','POST');setUser(null);navigate('/')}catch(e){notify(e.message)}}
 async function wish(id){
 if(!user)return navigate('/login',{state:{from:location.pathname+location.search}})
 try{
 const list=user.wishlist.includes(id)?await api('wishlist/'+id,'DELETE'):await api('wishlist','POST',{productId:id})
 setUser(u=>u?{...u,wishlist:list}:null);notify(list.includes(id)?'Saved to wishlist':'Removed from wishlist')
 }catch(e){notify(e.message)}
 }
 function toggle(id){
 const next=compare.includes(id)?compare.filter(x=>x!==id):[...compare,id]
 if(next.length>4)return notify('Compare up to four items')
 setCompare(next);save('compare',next);notify(next.includes(id)?'Added to compare':'Removed from compare')
 }
 if(failure||catalog.error||categories.error||settings.error)return <main className="wrap empty"><h1>Store unavailable</h1><p>Check your connection and the API server.</p><button onClick={()=>window.location.reload()}>Try again</button></main>
 if(user===undefined||!catalog.data||!categories.data||!settings.data)return <main className="empty" role="status">Opening {brand}…</main>
 return <Store.Provider value={{user,setUser,logout,wish,compare,toggle,notify,products:catalog.data,categories:categories.data,config:settings.data,refresh:()=>{catalog.reload();categories.reload()}}}>{children}<div role="status" className={toast?'toast':'sr'}>{toast}</div></Store.Provider>
}
