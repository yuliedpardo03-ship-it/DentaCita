import {useEffect,useState} from 'react'
import {sb,useAuth,card,inp,btn,COLOR,hora} from './lib'
const CAMPOS=[['full_name','Nombre completo'],['doc_number','Número de documento'],['birth_date','Fecha de nacimiento','date'],['phone','Teléfono','tel'],['email','Correo','email'],['address','Dirección']]
const AREAS=[['allergies','Alergias'],['history','Antecedentes médicos relevantes'],['notes','Notas del odontólogo']]

export default function Pacientes(){
  const {profile}=useAuth(),staff=profile.role!=='paciente'
  const [q,setQ]=useState(''),[lista,setLista]=useState([]),[p,setP]=useState(null),[hist,setHist]=useState([]),[msg,setMsg]=useState(''),[v,setV]=useState(0)
  useEffect(()=>{
    let r=sb.from('patients').select('*').order('full_name')
    const t=q.replace(/[,()%]/g,'')
    if(t)r=r.or(`full_name.ilike.%${t}%,doc_number.ilike.%${t}%`)
    r.then(x=>{setLista(x.data||[]);if(!staff&&x.data?.[0]&&!p)setP(x.data[0])})
  },[q,v])
  useEffect(()=>{
    if(!p?.id){setHist([]);return}
    sb.from('appointments').select('*,services(name),dentist:profiles(full_name)').eq('patient_id',p.id).order('starts_at',{ascending:false}).then(r=>setHist(r.data||[]))
  },[p?.id])
  async function guardar(e){
    e.preventDefault()
    const {id,profile_id,...d}=p,row={...d,birth_date:d.birth_date||null}
    const r=id?await sb.from('patients').update(row).eq('id',id).select().single():await sb.from('patients').insert(row).select().single()
    if(r.error)return setMsg(r.error.message)
    setP(r.data);setMsg('Ficha guardada ✓');setV(v+1)
  }
  const ch=k=>e=>setP({...p,[k]:e.target.value})
  return <div className="mx-auto max-w-4xl space-y-4">
    {staff&&<div className={card+' space-y-2'}>
      <div className="flex gap-2"><input className={inp} placeholder="Buscar por nombre o documento" value={q} onChange={e=>setQ(e.target.value)}/><button className={btn+' shrink-0'} onClick={()=>{setP({full_name:'',doc_type:'CC'});setMsg('')}}>+ Nuevo</button></div>
      {lista.map(x=><button key={x.id} onClick={()=>{setP(x);setMsg('')}} className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-teal-50">{x.full_name} <span className="text-slate-500">· {x.doc_type} {x.doc_number}</span></button>)}
      {!lista.length&&<p className="text-sm text-slate-500">Sin resultados.</p>}
    </div>}
    {p&&<form onSubmit={guardar} className={card+' grid gap-3 md:grid-cols-2'}>
      <label className="text-sm text-slate-600">Tipo de documento<select className={inp} value={p.doc_type||'CC'} onChange={ch('doc_type')}>{['CC','TI','CE','Pasaporte'].map(t=><option key={t}>{t}</option>)}</select></label>
      {CAMPOS.map(([k,l,t])=><label key={k} className="text-sm text-slate-600">{l}<input className={inp} type={t||'text'} required={k==='full_name'} value={p[k]||''} onChange={ch(k)}/></label>)}
      {AREAS.filter(a=>staff||a[0]!=='notes').map(([k,l])=><label key={k} className="text-sm text-slate-600 md:col-span-2">{l}<textarea className={inp} rows={2} value={p[k]||''} onChange={ch(k)}/></label>)}
      <div className="flex items-center gap-3 md:col-span-2"><button className={btn}>Guardar ficha</button><span className="text-sm text-slate-600">{msg}</span></div>
    </form>}
    {p?.id&&<div className={card+' space-y-1'}>
      <h2 className="font-semibold text-teal-700">Historial de citas</h2>
      {!hist.length&&<p className="text-sm text-slate-500">Aún no hay citas.</p>}
      {hist.map(c=><div key={c.id} className="flex flex-wrap justify-between gap-2 border-t pt-1 text-sm"><span>{new Date(c.starts_at).toLocaleDateString('es-CO')} {hora(c.starts_at)} · {c.services?.name} · Dr(a). {c.dentist?.full_name}{c.treatment_note&&` — ${c.treatment_note}`}</span><span className={`rounded-full px-2 py-0.5 text-xs ${COLOR[c.status]}`}>{c.status}</span></div>)}
    </div>}
  </div>
}
