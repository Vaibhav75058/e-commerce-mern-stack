import {useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {LayoutDashboard,Boxes,Package,Users,Tags,TicketPercent,Star,History,MessagesSquare,Plus,ArrowUpRight} from 'lucide-react'
import {api,useStore,date,money,useLoad,stock} from '../config'
import {Dialog,Load,Picture} from '../components/UI'
const tabs={Overview:LayoutDashboard,Orders:Package,Products:Boxes,Categories:Tags,Customers:Users,Coupons:TicketPercent,Reviews:Star,Support:MessagesSquare,Audit:History}
const endpoint={Products:'products',Categories:'categories',Customers:'users',Orders:'orders',Reviews:'reviews',Coupons:'coupons',Support:'tickets',Audit:'audit'}
export default function AdminDashboard(){
 const [params,set]=useSearchParams()
 const tab=Object.hasOwn(tabs,params.get('tab'))?params.get('tab'):'Overview'
 const {logout}=useStore()
 return <div className="wrap admin">
 <aside><h3>Store admin</h3>{Object.entries(tabs).map(([name,Icon])=><button key={name} className={tab===name?'':'plain'} onClick={()=>set({tab:name})}><Icon size={17}/>{name}</button>)}<button className="plain" onClick={logout}>Sign out</button></aside>
 <div className="adminbody">{tab==='Overview'?<Overview/>:<Manager tab={tab} key={tab}/>}</div>
 </div>
}
function Overview(){
 const orders=useLoad('orders'),customers=useLoad('users')
 const {products}=useStore()
 const [days,range]=useState(7)
 const low=products.filter(p=>stock(p)<=5)
 const today=new Date();today.setHours(0,0,0,0)
 const buckets=Array.from({length:days},(_,i)=>{const d=new Date(today);d.setDate(today.getDate()+i-days+1);return {date:d,total:0}})
 return <Load result={orders}>{list=><Load result={customers}>{people=>{
 const paid=list.filter(o=>o.isPaid&&o.paidAt&&new Date(o.paidAt)>=buckets[0].date)
 const sales=paid.filter(o=>o.method!=='Razorpay Test')
 const sum=rows=>rows.reduce((n,o)=>n+Math.round(o.totalPrice*100),0)/100
 for(const b of buckets)b.total=sum(sales.filter(o=>new Date(o.paidAt).toDateString()===b.date.toDateString()))
 const max=Math.max(1,...buckets.map(b=>b.total))
 return <div className="stack"><div className="row"><h1>Overview</h1><select aria-label="Revenue period" value={days} onChange={e=>range(Number(e.target.value))}>{[7,14,30].map(d=><option value={d} key={d}>Last {d} days</option>)}</select></div>
 <div className="metrics">{[['Collected · '+days+'d',money(sum(sales)),'Orders'],['Open orders',list.filter(o=>!o.isDelivered&&o.status!=='Cancelled').length,'Orders'],['Low stock',low.length,'Products'],['Customers',people.filter(p=>!p.isAdmin).length,'Customers']].map(([title,value,url])=><Link className="panel" key={title} to={'?tab='+url}><small>{title}<ArrowUpRight size={15}/></small><h2>{value}</h2></Link>)}</div>
 <div className="panel stack"><div className="row"><h3>Daily collections</h3><small>INR · excludes test payments</small></div>
 <div className="chart" role="group" aria-label="Daily revenue">{buckets.map(b=><div key={String(b.date)} tabIndex={0} aria-label={date(b.date)+' '+money(b.total)}><i style={{height:100*b.total/max+'%'}}/><small>{b.date.getDate()}</small><span>{date(b.date)} · {money(b.total)}</span></div>)}</div>
 <small>Razorpay test captures · {money(sum(paid.filter(o=>o.method==='Razorpay Test')))}</small></div>
 <div className="row"><h2>Recent orders</h2><Link to="?tab=Orders">View all →</Link></div><Orders rows={list.slice(0,5)}/>
 <h2>Inventory alerts</h2>{!low.length&&<p>All available products have more than five units.</p>}{low.map(p=><Link className="mini" key={p._id} to={'?tab=Products&q='+encodeURIComponent(p.name)}><Picture src={p.image}/>{p.name}<strong>{stock(p)} left</strong></Link>)}
 </div>
 }}</Load>}</Load>
}
function Orders({rows}){return rows.length?<div className="table"><table><thead><tr>{['Order','Customer','Fulfilment','Payment','Amount'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(o=><tr key={o._id}><td><Link to={'/order/'+o._id}>#{o._id.slice(-6)} ↗</Link><small>{date(o.createdAt)}</small></td><td>{o.buyer||o.user?.name||'Legacy'}</td><td>{o.status}</td><td>{o.paymentStatus||(o.isPaid?'Paid':'Unconfirmed')}</td><td>{money(o.totalPrice)}</td></tr>)}</tbody></table></div>:<p>No matching orders</p>}
function Manager({tab}){
 const {refresh,notify}=useStore(),path=endpoint[tab],result=useLoad(path)
 const [params]=useSearchParams()
 const [query,search]=useState(params.get('q')||''),[item,edit]=useState(null),[status,filter]=useState('')
 async function act(url,method,body){
 try{await api(url,method,body);refresh();result.reload();edit(null);notify('Saved')}catch(e){notify(e.message);return e.message}
 }
 return <div className="stack"><div className="row"><h1>{tab}</h1>{['Categories','Products','Coupons'].includes(tab)&&<button onClick={()=>edit({})}><Plus size={16}/>Add new</button>}</div>
 <div className="row"><input placeholder={'Search '+tab.toLowerCase()} aria-label="Search records" value={query} onChange={e=>search(e.target.value)}/>{tab==='Orders'&&<select aria-label="Order status" value={status} onChange={e=>filter(e.target.value)}><option value="">All statuses</option>{['Awaiting payment','Processing','Packed','Shipped','Out for Delivery','Delivered','Cancelled'].map(v=><option key={v}>{v}</option>)}</select>}</div>
 <Load result={result}>{data=>{
 const list=data.filter(v=>(!status||v.status===status)&&JSON.stringify(v).toLowerCase().includes(query.toLowerCase()))
 if(tab==='Orders')return <Orders rows={list}/>
 if(!list.length)return <p>No matching records</p>
 return list.map(v=>{
 const url=path+'/'+v._id
 if(tab==='Reviews')return <div key={v._id} className="panel stack"><h3>{v.name}</h3>{v.reviews.map(r=><div className="row" key={r._id}><span>{r.name} · {r.rating}/5<p>{r.comment}</p></span><button onClick={()=>act(url+'/'+r._id,'PUT',{hidden:!r.hidden})}>{r.hidden?'Restore':'Hide'}</button></div>)}</div>
 if(tab==='Support')return <form key={v._id} className="panel stack" onSubmit={e=>{e.preventDefault();act(url,'PUT',{reply:e.target.reply.value})}}><strong>{v.email}</strong><p>{v.message}</p><textarea name="reply" aria-label="Response" defaultValue={v.reply} required/><button>Save response</button></form>
 if(tab==='Audit')return <div className="record" key={v._id}><strong>{v.actor}</strong><small>{v.action}</small><small>{new Date(v.createdAt).toLocaleString()}</small></div>
 return <article key={v._id} className="record">{v.image&&<Picture src={v.image}/>}<div><strong>{v.name||v.code}</strong>
 <small>{tab==='Products'?money(v.price)+' · '+v.stock+' units · '+(v.category?.name||'Unassigned'):tab==='Coupons'?v.percent+'% · Min '+money(v.minimum/100)+' · '+date(v.expires):v.email||''}</small></div>
 <div className="actions">
 {tab==='Customers'?v.isAdmin?<small>Admin</small>:<button className="outline" onClick={()=>confirm('Change account access?')&&act(url,v.disabled?'PUT':'DELETE')}>{v.disabled?'Reactivate':'Disable'}</button>:tab==='Coupons'?<button onClick={()=>act(url,'PUT',{active:!v.active})}>{v.active?'Disable':'Enable'}</button>:<><button className="outline" onClick={()=>edit(v)}>Edit</button><button className="plain" onClick={()=>confirm('Remove '+v.name+'?')&&act(url,'DELETE')}>{tab==='Products'?'Archive':'Delete'}</button></>}
 </div></article>
 })
 }}</Load>
 {item&&<Dialog title={(item._id?'Edit ':'Add ')+tab.toLowerCase()} close={()=>edit(null)}><Editor v={item} tab={tab} act={act}/></Dialog>}
 </div>
}
function Editor({v,tab,act}){
 const [image,set]=useState(v.image||''),[busy,wait]=useState(false),[error,fail]=useState('')
 const {categories}=useStore()
 const product=tab==='Products',coupon=tab==='Coupons'
 async function upload(e){
 const file=e.target.files[0];if(!file)return
 wait(true);fail('')
 const data=new FormData();data.append('image',file)
 try{set((await api('media','POST',data)).image)}catch(err){fail(err.message)}finally{wait(false)}
 }
 async function submit(e){
 e.preventDefault();wait(true)
 const body=Object.fromEntries(new FormData(e.target))
 if(product){
 for(const k of ['price','stock','originalPrice'])body[k]=Number(body[k])
 for(const k of ['variants','gallery','offers'])body[k]=body[k].split('\n').map(s=>s.trim()).filter(Boolean)
 body.inStock=!!body.inStock;body.previousStock=v.stock
 }
 if(coupon){body.percent=Number(body.percent);body.minimum=Math.round(Number(body.minimum)*100);body.active=true;body.expires=new Date(body.expires).toISOString()}
 const msg=await act(endpoint[tab]+(v._id?'/'+v._id:''),v._id?'PUT':'POST',body)
 if(msg){wait(false);fail(msg)}
 }
 return <form className="stack" onSubmit={submit}>
 {coupon?<><label>Code<input name="code" required maxLength="24"/></label><label>Discount %<input type="number" name="percent" min="1" max="99" required/></label><label>Minimum spend ₹<input type="number" min="0" defaultValue="0" step=".01" name="minimum" required/></label><label>Expires<input name="expires" required type="datetime-local"/></label></>:<>
 <label>Name<input required name="name" defaultValue={v.name}/></label>
 {product&&<><div className="fields"><label>Brand<input required name="brand" defaultValue={v.brand}/></label><label>Category<select name="category" required defaultValue={v.category?._id||''}><option value="">Select category</option>{categories.map(c=><option value={c._id} key={c._id}>{c.name}</option>)}</select></label>
 {['price','originalPrice','stock'].map(k=><label key={k}>{k==='originalPrice'?'List price ₹':k==='price'?'Price ₹':'Stock'}<input type="number" name={k} min="0" required={k!=='originalPrice'} step={k==='stock'?1:0.01} defaultValue={v[k]}/></label>)}
 <label>Delivery estimate<input name="deliveryDays" defaultValue={v.deliveryDays}/></label></div>
 <label className="check"><input type="checkbox" name="inStock" defaultChecked={v.inStock!==false}/>Available for sale</label>
 <label>Description<textarea name="description" required defaultValue={v.description}/></label></>}
 <label>Image URL<input name="image" required={product} value={image} onChange={e=>set(e.target.value)}/></label>
 <label>Or upload a photo<input type="file" onChange={upload} accept="image/jpeg,image/webp,image/png"/></label>
 {image&&<div className="mini"><Picture src={image} alt="Preview"/></div>}
 {product&&['variants','gallery','offers'].map(k=><label key={k}>{k==='gallery'?'Gallery URLs':k} · one per line<textarea name={k} defaultValue={v[k]?.join('\n')}/></label>)}
 </>}
 {error&&<p role="alert">{error}</p>}<button disabled={busy}>Save</button></form>
}
