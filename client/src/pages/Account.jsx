import {Link} from 'react-router-dom'
import {api,useStore,useLoad} from '../config'
import {Load} from '../components/UI'
import {useState} from 'react'
export function AddressFields({item={}}){
 return <div className="fields">{Object.entries({fullName:'Full name',phone:'Mobile number',flat:'House / flat',area:'Street / area',city:'City',state:'State',pincode:'PIN code'}).map(([key,text])=><label key={key}>{text}<input required name={key} defaultValue={item[key]} maxLength={key==='phone'?10:key==='pincode'?6:70} inputMode={['phone','pincode'].includes(key)?'numeric':'text'} pattern={key==='phone'?'[6-9][0-9]{9}':key==='pincode'?'[1-9][0-9]{5}':undefined}/></label>)}</div>
}
export default function Account({support}){
 const {user,setUser,logout,notify}=useStore()
 const tickets=useLoad(support?'support':null)
 const [item,edit]=useState(null)
 async function address(method,id,body){
 try{const addresses=await api('address'+(id?'/'+id:''),method,body);setUser({...user,addresses});edit(null);notify('Addresses updated')}catch(e){notify(e.message)}
 }
 async function submit(e){
 e.preventDefault()
 const form=e.target,data=Object.fromEntries(new FormData(form))
 try{
 if(support){await api('support','POST',data);form.reset();tickets.reload();notify('Request saved')}
 else{setUser(await api('auth/profile','PUT',data));notify('Profile saved')}
 }catch(err){notify(err.message)}
 }
 return <div className="wrap content narrow stack"><h1>{support?'Customer support':'Your account'}</h1>
 {!support&&<div className="actions"><Link to="/myorders">Orders</Link><Link to="/wishlist">Wishlist</Link><Link to="/support">Support</Link><button className="plain" onClick={logout}>Sign out</button></div>}
 <form className="panel stack" onSubmit={submit}>{support?<label>How can we help?<textarea name="message" maxLength="2000" required/></label>:<><p>{user.email}</p><label>Name<input name="name" defaultValue={user.name} maxLength="80" required/></label></>}<button>{support?'Send request':'Save profile'}</button></form>
 {support?<Load result={tickets}>{rows=>rows.map(t=><article className="panel" key={t._id}><h3>{t.message}</h3><p>{t.reply||'Awaiting a response'}</p></article>)}</Load>:<>
 <div className="row"><h2>Saved addresses</h2><button className="outline" onClick={()=>edit({})}>Add address</button></div>
 {item&&<form key={item._id||'new'} className="panel stack" onSubmit={e=>{e.preventDefault();address(item._id?'PUT':'POST',item._id,Object.fromEntries(new FormData(e.target)))}}><AddressFields item={item}/><button>Save address</button><button type="button" className="plain" onClick={()=>edit(null)}>Cancel</button></form>}
 {user.addresses.map(a=><article className="panel stack" key={a._id}><h3>{a.fullName}</h3><p>{[a.flat,a.area,a.city,a.state,a.pincode,a.phone].join(', ')}</p><div className="actions"><button onClick={()=>edit(a)}>Edit</button><button className="plain" onClick={()=>confirm('Remove address?')&&address('DELETE',a._id)}>Remove</button></div></article>)}</>}
 </div>
}

