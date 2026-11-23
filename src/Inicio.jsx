import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {Plus,ClipboardList,Calendar,CheckCircle2,Clock,XCircle,Stethoscope} from 'lucide-react'
import {sb,useAuth,COLOR,ymd,hora,rango} from './lib'

const Vacio=({t})=><div className="flex flex-col items-center gap-2 py-10 text-slate-500"><Stethoscope className="h-8 w-8"/><p className="text-sm">{t}</p></div>
const caja='rounded-2xl border border-slate-200 bg-white'

export default function Inicio(){
  const {profile}=useAuth(),staff=profile.role!=='paciente'
  const [citas,setCitas]=useState([])
  useEffect(()=>{
    let q=sb.from('appointments').select('*,patients(full_name),services(name),dentist:profiles(full_name)').order('starts_at')
    if(staff){const [a,b]=rango(ymd(new Date()));q=q.gte('starts_at',a).lt('starts_at',b)}
    else q=q.gte('starts_at',new Date().toISOString()).in('status',['pendiente','confirmada'])
    q.then(r=>setCitas(r.data||[]))
  },[staff])
  const n=(...s)=>citas.filter(c=>s.includes(c.status)).length
  const stats=[['Citas hoy',citas.length,Calendar,'bg-teal-50 text-teal-700'],['Atendidas',n('atendida'),CheckCircle2,'bg-emerald-50 text-emerald-600'],['Pendientes',n('pendiente','confirmada'),Clock,'bg-amber-50 text-amber-600'],['Canceladas',n('cancelada'),XCircle,'bg-rose-50 text-rose-600']]
  const fecha=new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','')
  return <div className="mx-auto max-w-5xl space-y-5">
    <div>
      <p className="text-sm text-slate-500">{fecha}</p>
      <h1 className="text-3xl font-extrabold tracking-tight">Hola, {(profile.full_name||'').split(' ')[0]} 👋</h1>
      <p className="text-slate-500">{staff?'Resumen de las citas de hoy en el consultorio.':'Gestiona tus citas odontológicas.'}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      <Link to="/calendario" className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 font-semibold text-white hover:bg-teal-700"><Plus className="h-4 w-4"/>Agendar cita</Link>
      {staff&&<Link to="/resumen" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50"><ClipboardList className="h-4 w-4"/>Resumen del día</Link>}
    </div>
    {staff&&<div className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([t,v,I,c])=><div key={t} className={caja+' flex items-center gap-3 p-4'}>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${c}`}><I className="h-5 w-5"/></span>
      <div><div className="text-2xl font-bold leading-none">{v}</div><div className="mt-1 text-xs text-slate-500">{t}</div></div></div>)}</div>}
    <h2 className="text-lg font-bold">{staff?'Citas de hoy':'Mis próximas citas'}</h2>
    <div className={caja}>
      {!citas.length&&<Vacio t={staff?'No hay citas programadas para hoy.':'No tienes citas programadas. ¡Agenda una!'}/>}
      {citas.map(c=><div key={c.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4 text-sm last:border-0">
        <div><b>{staff?hora(c.starts_at):new Date(c.starts_at).toLocaleDateString('es-CO',{day:'numeric',month:'short'})+' · '+hora(c.starts_at)}</b> · {c.services?.name}<br/><span className="text-slate-500">{staff?c.patients?.full_name+' · ':''}Dr(a). {c.dentist?.full_name}</span></div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COLOR[c.status]}`}>{c.status}</span>
      </div>)}
    </div>
  </div>
}
