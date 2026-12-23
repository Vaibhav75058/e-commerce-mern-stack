import {useState,useRef,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {MessageCircle,Send,RotateCcw} from 'lucide-react'
import {money,api,useStore} from '../config'
import {Dialog,Picture} from './UI'
export default function ChatBot(){
 const [open,show]=useState(false),[text,set]=useState(''),[messages,update]=useState([]),[busy,wait]=useState(false)
 const {user}=useStore()
 const box=useRef()
 useEffect(()=>{if(box.current)box.current.scrollTop=box.current.scrollHeight},[messages,busy,open])
 async function ask(value){
 const message=value.trim()
 if(!message||busy)return
 set('');wait(true)
 const previous=messages.findLast(m=>m.products?.length)?.products.map(p=>p._id)||[]
 update(old=>[...old.slice(-14),{message}])
 try{const answer=await api('chat','POST',{message,previous});update(old=>[...old,answer])}
 catch{update(old=>[...old,{retry:message}])}finally{wait(false)}
 }
 return <>
 <button className="launcher" aria-label="Shopping assistant" onClick={()=>show(true)}><MessageCircle fill="white" size={24}/></button>
 {open&&<Dialog close={()=>show(false)} title="Shopping assistant" styleName="chat"><div className="conversation" ref={box} aria-live="polite">
 <div className="bubble">What are you looking for? Ask in English, Hindi or Hinglish.</div>
 {messages.map((m,i)=><div className={m.message?'bubble me':'bubble'} key={i}>{m.message||m.reply}
 {m.retry&&<button onClick={()=>ask(m.retry)}>Retry</button>}
 {m.products?.map(p=><Link className="mini" key={p._id} onClick={()=>show(false)} to={'/product/'+p._id}><Picture src={p.image}/><span>{p.name}<small>{money(p.price)} · {p.stock} left</small></span></Link>)}
 {m.orders?.map(o=><Link className="mini" key={o._id} onClick={()=>show(false)} to={'/order/'+o._id}>#{o._id.slice(-6)} · {o.isDelivered?'Delivered':o.status} →</Link>)}
 {m.products?.length>0&&<small>{m.source==='gemini'?'Ranked by Gemini':'Store search'}</small>}
 </div>)}
 {busy&&<div className="bubble typing">Checking the store…</div>}</div>
 <div className="prompts">{[...(messages.some(m=>m.products?.length)?['Cheapest?','Compare these']:['Phones under ₹70,000','Music essentials']),...(user?['My orders']:[])].map(q=><button className="outline" key={q} onClick={()=>ask(q)} disabled={busy}>{q}</button>)}</div>
 <form className="row" onSubmit={e=>{e.preventDefault();ask(text)}}><button aria-label="Clear conversation" className="icon" type="button" disabled={busy} onClick={()=>{update([]);set('')}}><RotateCcw size={18}/></button><input autoFocus maxLength="400" aria-label="Message" placeholder="Ask a question…" value={text} onChange={e=>set(e.target.value)}/><button aria-label="Send" disabled={busy||!text.trim()}><Send size={18}/></button></form>
 </Dialog>}</>
}
