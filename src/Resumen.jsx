import {useEffect,useState} from 'react'
import {sb,useAuth,card,inp,btn,btn2,COLOR,ymd,hora,rango} from './lib'

export default function Resumen(){
  const {profile}=useAuth()
  const [dia,setDia]=useState(ymd(new Date())),[den,setDen]=useState(profile.role==='odontologo'?profile.id:'')
  const [dens,setDens]=useState([]),[citas,setCitas]=useState([]),[notas,setNotas]=useState({})
  useEffect(()=>{sb.from('profiles').select('id,full_name').eq('role','odontologo').then(r=>setDens(r.data||[]))},[])
  const cargar=()=>{
    let q=sb.from('appointments').select('*,patients(full_name),services(name),dentist:profiles(full_name)').gte('starts_at',rango(dia)[0]).lt('starts_at',rango(dia)[1]).order('starts_at')
    if(den)q=q.eq('dentist_id',den)
    q.then(r=>setCitas(r.data||[]))
  }
  useEffect(()=>{cargar()},[dia,den])
  const n=(...s)=>citas.filter(c=>s.includes(c.status)).length
  async function marcar(c,estado){
    const upd={status:estado}
    if(estado==='atendida')upd.treatment_note=notas[c.id]||c.treatment_note
    await sb.from('appointments').update(upd).eq('id',c.id);cargar()
  }
  const tarjetas=[['Atendidas',n('atendida'),'text-emerald-700 bg-emerald-50'],['Canceladas',n('cancelada'),'text-rose-700 bg-rose-50'],['No asistió',n('no asistió'),'text-slate-700 bg-slate-100'],['Pendientes',n('pendiente','confirmada'),'text-amber-700 bg-amber-50']]
  return <div className="mx-auto max-w-5xl space-y-4">
    <div className={card+' grid gap-3 md:grid-cols-2'}>
      <label className="text-sm text-slate-600">Fecha<input className={inp} type="date" value={dia} onChange={e=>setDia(e.target.value)}/></label>
      <label className="text-sm text-slate-600">Odontólogo<select className={inp} value={den} onChange={e=>setDen(e.target.value)}><option value="">Todos</option>{dens.map(d=><option key={d.id} value={d.id}>{d.full_name}</option>)}</select></label>
    </div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{tarjetas.map(([t,v,c])=><div key={t} className={`rounded-xl p-4 ${c}`}><div className="text-3xl font-bold">{v}</div><div className="text-sm">{t}</div></div>)}</div>
    <div className={card+' overflow-x-auto'}>
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-slate-500"><tr><th className="p-2">Hora</th><th>Paciente</th><th>Servicio</th><th>Odontólogo</th><th>Estado</th><th>Atención</th></tr></thead>
        <tbody>{citas.map(c=><tr key={c.id} className="border-t align-top">
          <td className="p-2 font-medium">{hora(c.starts_at)}</td><td>{c.patients?.full_name}</td><td>{c.services?.name}</td><td>{c.dentist?.full_name}</td>
          <td><span className={`rounded-full px-2 py-0.5 text-xs ${COLOR[c.status]}`}>{c.status}</span></td>
          <td className="space-y-1 py-2">{['pendiente','confirmada'].includes(c.status)?<>
            <input className={inp} placeholder="Nota del tratamiento" value={notas[c.id]||''} onChange={e=>setNotas({...notas,[c.id]:e.target.value})}/>
            <div className="flex gap-1"><button className={btn+' !px-3 !py-1.5 text-sm'} onClick={()=>marcar(c,'atendida')}>Atendida</button><button className={btn2} onClick={()=>marcar(c,'no asistió')}>No asistió</button></div></>:<span className="text-slate-500">{c.treatment_note}</span>}</td>
        </tr>)}</tbody>
      </table>
      {!citas.length&&<p className="p-2 text-sm text-slate-500">No hay citas en esta fecha.</p>}
    </div>
  </div>
}
