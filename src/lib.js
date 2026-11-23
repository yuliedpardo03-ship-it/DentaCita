import {createClient} from '@supabase/supabase-js'
import {createContext,useContext} from 'react'
export const sb=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY,{auth:{flowType:'pkce'}})
export const Auth=createContext(null)
export const useAuth=()=>useContext(Auth)
// Horario de atención (editable). dias: 0=domingo … 6=sábado. Citas de `paso` minutos.
export const H={ini:8,fin:18,paso:30,dias:[1,2,3,4,5,6]}
export const COLOR={pendiente:'bg-amber-100 text-amber-800',confirmada:'bg-sky-100 text-sky-800',atendida:'bg-emerald-100 text-emerald-800',cancelada:'bg-rose-100 text-rose-800','no asistió':'bg-slate-200 text-slate-700'}
export const inp='w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500'
export const btn='rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700 disabled:opacity-50'
export const btn2='rounded-lg border border-teal-600 px-3 py-1.5 text-sm text-teal-700 hover:bg-teal-50'
export const card='rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200'
export const ymd=d=>d.toLocaleDateString('sv-SE')
export const dt=s=>new Date(s+'T00:00')
export const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)}
export const hora=v=>new Date(v).toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'})
export const fechaL=s=>dt(s).toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})
export const rango=s=>[dt(s).toISOString(),dt(add(s,1)).toISOString()]
export const slots=s=>{const d=dt(s);if(!H.dias.includes(d.getDay()))return[];const o=[];for(let m=H.ini*60;m<H.fin*60;m+=H.paso){const x=new Date(d);x.setMinutes(m);o.push(x)}return o}
