import {useEffect,useState,createContext,useContext} from 'react'
export const brand=import.meta.env.VITE_BRAND_NAME||'ShopEase'
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)||import.meta.env.DEV
const remote=(import.meta.env.VITE_API_URL||'/api').replace(/\/$/,'')
export const base=local?'/api':remote.endsWith('/api')?remote:remote+'/api'
export const money=n=>Number(n).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
export const date=v=>new Date(v).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
export const stock=p=>p&&p.inStock!==false?p.stock:0
export const media=url=>url?.startsWith('/api/')?base+url.slice(4):/^https:\/\/|^\/studio\//.test(url)?url:'/missing.svg'
export async function api(path,method='GET',data){
 const upload=data instanceof FormData
 const r=await fetch(base+'/'+path,{method,credentials:'include',headers:{'X-Shop-Request':'1',...(!upload&&data?{'Content-Type':'application/json'}:{})},body:upload?data:JSON.stringify(data),signal:AbortSignal.timeout(25000)})
 const result=await r.json().catch(()=>{throw Error('API unavailable. Check the server and retry.')})
 if(!r.ok){
 if(r.status===401&&!path.startsWith('auth/'))window.dispatchEvent(new Event('expired'))
 throw Error(result.message||'Please try again')
 }
 return result
}
export function useLoad(path){
 const [version,reload]=useState(0),[result,set]=useState({})
 useEffect(()=>{
 let active=true
 if(path)api(path).then(data=>{if(active)set({path,data})}).catch(e=>{if(active)set({path,error:e.message})})
 return ()=>{active=false}
 },[path,version])
 return {...(result.path===path?result:{}),reload:()=>reload(v=>v+1)}
}
export function read(key){
 try{const a=JSON.parse(localStorage.getItem(key));return Array.isArray(a)?a:[]}catch{return []}
}
export function save(key,value){localStorage.setItem(key,JSON.stringify(value))}
export const Store=createContext(null)
export const useStore=()=>useContext(Store)
export const Basket=createContext(null)
export const useCart=()=>useContext(Basket)
export const script=src=>new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.src=src;s.async=true;s.onload=resolve;s.onerror=()=>reject(Error('Service unavailable. Please retry.'));document.head.appendChild(s)
})
