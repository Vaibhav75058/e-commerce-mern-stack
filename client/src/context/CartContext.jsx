import {useState,useEffect} from 'react'
import {Basket,useStore,read,save,stock} from '../config'
const keyFor=i=>i._id+':'+(i.variant||'')
function merge(...lists){
 const result=new Map()
 for(const i of lists.flat()){
 if(!i?._id||!Number.isInteger(i.qty)||i.qty<=0)continue
 const key=keyFor(i)
 result.set(key,{_id:i._id,variant:i.variant||'',qty:Math.min(25,(result.get(key)?.qty||0)+i.qty),key})
 }
 return [...result.values()]
}
export function CartProvider({children}){
 const {user}=useStore()
 return <Cart key={user?._id||'guest'} owner={user?._id}>{children}</Cart>
}
function Cart({owner,children}){
 const storage=owner?'basket:'+owner:'guestCart'
 const [items,set]=useState(()=>merge(read(storage),owner?read('guestCart'):[],read('cartItems')))
 const {products,notify}=useStore()
 useEffect(()=>{save(storage,items);localStorage.removeItem('cartItems');if(owner)localStorage.removeItem('guestCart')},[storage,items,owner])
 const cart=items.map(i=>({...products.find(p=>p._id===i._id),...i}))
 function change(p,qty=1,variant=''){
 if(qty>0&&cart.filter(i=>i._id===p._id).reduce((n,i)=>n+i.qty,0)+qty>Math.min(stock(p),25))return notify('Quantity limit reached')
 const key=keyFor({...p,variant})
 set(old=>old.some(i=>i.key===key)?old.map(i=>i.key===key?{...i,qty:i.qty+qty}:i).filter(i=>i.qty>0):merge(old,[{...p,qty,variant}]))
 if(qty>0)notify('Added to cart')
 }
 const clear=()=>set([])
 return <Basket.Provider value={{cart,change,clear,count:cart.reduce((n,i)=>n+i.qty,0),remove:key=>set(old=>old.filter(i=>i.key!==key))}}>{children}</Basket.Provider>
}
