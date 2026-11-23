import {useEffect,useState} from 'react'
import {sb,card,btn,btn2,inp,COLOR,ymd,add,hora,fechaL,rango} from './lib'

export default function Recordatorios(){
  const [dia,setDia]=useState(add(ymd(new Date()),1)),[citas,setCitas]=useState([])
  const cargar=()=>sb.from('appointments').select('*,patients(full_name,phone),services(name),dentist:profiles(full_name)').neq('status','cancelada').gte('starts_at',rango(dia)[0]).lt('starts_at',rango(dia)[1]).order('starts_at').then(r=>setCitas(r.data||[]))
  useEffect(()=>{cargar()},[dia])
  async function enviar(c){
    const t=(c.patients?.phone||'').replace(/\D/g,''),num=t.length===10?'57'+t:t
    const m=`Hola ${c.patients.full_name}, le recordamos su cita en DentaCita el ${fechaL(dia)} a las ${hora(c.starts_at)} con el/la Dr(a). ${c.dentist?.full_name}. Responda este mensaje para confirmar o reprogramar.`
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(m)}`,'_blank')
    await sb.from('appointments').update({reminder_sent:true}).eq('id',c.id);cargar()
  }
  return <div className="mx-auto max-w-3xl space-y-4">
    <div className={card+' flex items-center gap-3'}><label className="text-sm text-slate-600">Citas del día<input className={inp} type="date" value={dia} onChange={e=>setDia(e.target.value)}/></label></div>
    <div className={card+' space-y-2'}>
      {!citas.length&&<p className="text-sm text-slate-500">No hay citas para esta fecha.</p>}
      {citas.map(c=><div key={c.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm first:border-0 first:pt-0">
        <div><b>{hora(c.starts_at)}</b> · {c.patients?.full_name}<br/>{c.services?.name} · Dr(a). {c.dentist?.full_name} <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${COLOR[c.status]}`}>{c.status}</span></div>
        <div className="flex items-center gap-2">{c.reminder_sent&&<span className="text-emerald-700">✓ Enviado</span>}<button className={c.reminder_sent?btn2:btn} onClick={()=>enviar(c)}>{c.reminder_sent?'Reenviar':'Enviar recordatorio por WhatsApp'}</button></div>
      </div>)}
    </div>
  </div>
}
