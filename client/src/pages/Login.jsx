import {useEffect,useState,useRef} from 'react'
import {Link,useNavigate,useLocation} from 'react-router-dom'
import {api,useStore,script} from '../config'
const titles={login:'Welcome back',register:'Create account',verify:'Verify email',resend:'Resend verification','forgot-password':'Forgot password?','reset-password':'Reset password'}
export default function Login({mode}){
 const {setUser,config}=useStore()
 const location=useLocation(),nav=useNavigate()
 const [message,set]=useState(''),[busy,wait]=useState(false),[cooldown,tick]=useState(0),[error,fail]=useState('')
 const login=mode==='login',signup=mode==='register',reset=mode==='reset-password',verify=mode==='verify'
 const target=location.state?.from||'/account'
 const google=useRef()
 useEffect(()=>{
 if(!cooldown)return
 const timer=setTimeout(()=>tick(cooldown-1),1000)
 return ()=>clearTimeout(timer)
 },[cooldown])
 useEffect(()=>{
 const client_id=import.meta.env.VITE_GOOGLE_CLIENT_ID
 if(!login||!client_id||config.google!==client_id)return
 let mounted=true
 script('https://accounts.google.com/gsi/client').then(()=>{
 if(!mounted)return
 window.google.accounts.id.initialize({client_id,callback:async({credential})=>{
 try{setUser(await api('auth/google','POST',{credential}));nav(target,{replace:true})}catch(e){fail(e.message)}
 }})
 window.google.accounts.id.renderButton(google.current,{theme:'outline'})
 }).catch(()=>fail('Google unavailable. Use your email.'))
 return ()=>{mounted=false}
 },[login,config.google,nav,setUser,target])
 async function submit(e){
 e.preventDefault();wait(true);fail('');set('')
 const values=Object.fromEntries(new FormData(e.target))
 if(reset||verify)values.token=location.hash.slice(1)
 try{
 const data=await api('auth/'+mode,'POST',values)
 if(login){setUser(data);nav(target,{replace:true})}
 else{set(data.message);if(!signup&&!verify&&!reset)tick(60)}
 }catch(err){fail(err.message)}finally{wait(false)}
 }
 return <div className="wrap auth"><div className="authart"><img src="/studio/hero.webp" alt=""/></div>
 <form className="stack" onSubmit={submit}>
 <h1>{titles[mode]}</h1>
 {signup&&<label>Full name<input required name="name" autoComplete="name" maxLength="80"/></label>}
 {!reset&&!verify&&<label>Email address<input type="email" required autoComplete="email" name="email"/></label>}
 {(signup||login||reset)&&<label>Password<input type="password" required autoComplete={login?'current-password':'new-password'} name="password" minLength={login?1:10} maxLength={login?256:72}/>{!login&&<small>Use at least 10 characters.</small>}</label>}
 {login&&<Link to="/forgot-password">Forgot password?</Link>}
 {verify&&<p>Confirm this email address to activate your account.</p>}
 {error&&<p className="error" role="alert">{error}</p>}
 {message&&<p role="status">{message}</p>}
 {(!message||cooldown||mode==='resend'||mode==='forgot-password')?<button disabled={busy||!!cooldown}>{busy?'Please wait…':cooldown?'Resend in '+cooldown+'s':login?'Sign in':mode==='forgot-password'?'Send reset link':titles[mode]}</button>:null}
 {login&&<div ref={google}/>}
 {login?<Link to="/register" state={location.state}>New here? Create account</Link>:<Link to="/login" state={location.state}>Back to sign in</Link>}
 {(login||signup||verify)&&<Link to="/resend">Resend verification</Link>}
 </form></div>
}
