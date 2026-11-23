import {useEffect,useState,useCallback} from 'react'
import {sb,useAuth,COLOR,inp,btn,btn2,card,ymd,dt,add,hora,fechaL,rango,slots} from './lib'

export default function Agenda(){
  const {profile}=useAuth(),staff=profile.role!=='paciente'
  const [vista,setVista]=useState('mes'),[dia,setDia]=useState(ymd(new Date()))
  const [dens,setDens]=useState([]),[servs,setServs]=useState([]),[pacs,setPacs]=useState([])
  const [citas,setCitas]=useState([]),[busy,setBusy]=useState([]),[msg,setMsg]=useState('')
  const vacio={den:'',serv:'',pac:'',hora:'',edit:null},[f,setF]=useState(vacio)
  const lun=s=>{const d=dt(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)}
  const ini=vista==='mes'?lun(dia.slice(0,8)+'01'):lun(dia)
  const n=vista==='mes'?42:7,dias=Array.from({length:n},(_,i)=>add(ini,i))

  useEffect(()=>{
    sb.from('profiles').select('id,full_name').eq('role','odontologo').then(r=>setDens(r.data||[]))
    sb.from('services').select('*').order('id').then(r=>setServs(r.data||[]))
    sb.from('patients').select('id,full_name').order('full_name').then(r=>setPacs(r.data||[]))
  },[])
  const cargar=useCallback(async()=>{
    let q=sb.from('appointments').select('*,patients(full_name),services(name),dentist:profiles(full_name)').order('starts_at')
    if(staff)q=q.gte('starts_at',rango(ini)[0]).lt('starts_at',rango(add(ini,n-1))[1])
    const r=await q;setCitas(r.data||[])
  },[ini,n,staff])
  useEffect(()=>{cargar()},[cargar])
  useEffect(()=>{
    if(!f.den){setBusy([]);return}
    sb.rpc('busy_slots',{p_den:f.den,p_dia:dia}).then(r=>setBusy((r.data||[]).map(x=>+new Date(x))))
  },[f.den,dia,citas])

  const libres=slots(dia).filter(x=>x>new Date()&&!busy.includes(+x))
  async function guardar(){
    const pid=staff?f.pac:pacs[0]?.id
    if(!f.den||!f.serv||!f.hora||!pid)return setMsg('Completa todos los campos.')
    const row={dentist_id:f.den,service_id:+f.serv,starts_at:f.hora}
    const r=f.edit?await sb.from('appointments').update({...row,status:'pendiente',reminder_sent:false}).eq('id',f.edit):await sb.from('appointments').insert({...row,patient_id:pid})
    if(r.error)return setMsg(r.error.code==='23505'?'Esa hora ya fue ocupada. Elige otra.':r.error.message)
    setMsg('¡Cita guardada!');setF(vacio);cargar()
  }
  const estado=async(id,s)=>{await sb.from('appointments').update({status:s}).eq('id',id);cargar()}
  const repro=c=>{setF({den:c.dentist_id,serv:c.service_id,pac:c.patient_id,hora:'',edit:c.id});setDia(ymd(new Date(c.starts_at)));setMsg('Elige la nueva fecha y hora.')}
  const nav=k=>{const d=dt(dia);setDia(vista==='mes'?ymd(new Date(d.getFullYear(),d.getMonth()+k,1)):add(dia,7*k))}
  const sel=(k,ph,arr,v='id',l='full_name')=><select className={inp} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}><option value="">{ph}</option>{arr.map(x=><option key={x[v]} value={x[v]}>{x[l]}</option>)}</select>
  const lista=staff?citas.filter(c=>ymd(new Date(c.starts_at))===dia):citas.filter(c=>c.status!=='cancelada'&&new Date(c.starts_at)>new Date())

  return <div className="mx-auto max-w-4xl space-y-4">
    <div className={card}>
      <div className="mb-2 flex items-center justify-between">
        <button className={btn2} onClick={()=>nav(-1)}>‹</button>
        <b className="capitalize">{dt(dia).toLocaleDateString('es-CO',{month:'long',year:'numeric'})}</b>
        <button className={btn2} onClick={()=>nav(1)}>›</button>
      </div>
      <div className="mb-2 flex gap-2">{['mes','semana'].map(v=><button key={v} className={vista===v?btn:btn2} onClick={()=>setVista(v)}>{v==='mes'?'Mensual':'Semanal'}</button>)}</div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['L','M','M','J','V','S','D'].map((x,i)=><b key={i} className="text-slate-500">{x}</b>)}
        {dias.map(d=>{
          const k=citas.filter(c=>c.status!=='cancelada'&&ymd(new Date(c.starts_at))===d).length
          return <button key={d} onClick={()=>setDia(d)} className={`rounded-lg py-2 text-sm ${d===dia?'bg-teal-600 text-white':'hover:bg-teal-50'} ${vista==='mes'&&d.slice(0,7)!==dia.slice(0,7)?'opacity-40':''}`}>{+d.slice(8)}{k>0&&<div className="text-[10px]">● {k}</div>}</button>
        })}
      </div>
    </div>
    <div className={card+' space-y-2'}>
      <h2 className="font-semibold text-teal-700">{f.edit?'Reprogramar cita':'Agendar cita'} · <span className="capitalize">{fechaL(dia)}</span></h2>
      {staff&&sel('pac','Paciente…',pacs)}
      {sel('den','Odontólogo…',dens)}
      {sel('serv','Tipo de servicio…',servs,'id','name')}
      <select className={inp} value={f.hora} onChange={e=>setF({...f,hora:e.target.value})}><option value="">Hora libre…</option>{libres.map(x=><option key={+x} value={x.toISOString()}>{hora(x)}</option>)}</select>
      {!slots(dia).length&&<p className="text-sm text-slate-500">No hay atención este día.</p>}
      <div className="flex items-center gap-2"><button className={btn} onClick={guardar}>{f.edit?'Guardar cambio':'Agendar cita'}</button>{f.edit&&<button className={btn2} onClick={()=>setF(vacio)}>Descartar</button>}<span className="text-sm text-slate-600">{msg}</span></div>
    </div>
    <div className={card+' space-y-2'}>
      <h2 className="font-semibold text-teal-700">{staff?'Citas del día':'Mis próximas citas'}</h2>
      {!lista.length&&<p className="text-sm text-slate-500">No hay citas para mostrar.</p>}
      {lista.map(c=><div key={c.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm">
        <div><b>{new Date(c.starts_at).toLocaleDateString('es-CO')} {hora(c.starts_at)}</b> · {c.services?.name}<br/>{staff&&c.patients?.full_name+' · '}Dr(a). {c.dentist?.full_name}</div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs ${COLOR[c.status]}`}>{c.status}</span>
          {staff&&c.status==='pendiente'&&<button className={btn2} onClick={()=>estado(c.id,'confirmada')}>Confirmar</button>}
          {['pendiente','confirmada'].includes(c.status)&&<><button className={btn2} onClick={()=>repro(c)}>Reprogramar</button><button className={btn2} onClick={()=>confirm('¿Cancelar esta cita?')&&estado(c.id,'cancelada')}>Cancelar</button></>}
        </div>
      </div>)}
    </div>
  </div>
}
