import {useEffect,useState} from 'react'
import {Routes,Route,Navigate,NavLink,useNavigate} from 'react-router-dom'
import {Home,CalendarDays,Users,Bell,ClipboardList,LogOut} from 'lucide-react'
import {sb,Auth,useAuth} from './lib'
import Sesion from './Sesion'
import Inicio from './Inicio'
import Agenda from './Agenda'
import Recordatorios from './Recordatorios'
import Pacientes from './Pacientes'
import Resumen from './Resumen'

const TODOS=['paciente','odontologo','recepcion'],STAFF=['odontologo','recepcion']
const ROL={paciente:'Paciente',odontologo:'Odontólogo',recepcion:'Recepción'}
// [ruta, icono, etiqueta, roles, pantalla, etiqueta para pacientes]
const MENU=[
  ['/inicio',Home,'Inicio',TODOS,<Inicio/>],
  ['/calendario',CalendarDays,'Calendario',TODOS,<Agenda/>],
  ['/pacientes',Users,'Pacientes',TODOS,<Pacientes/>,'Mi ficha'],
  ['/recordatorios',Bell,'Recordatorios',STAFF,<Recordatorios/>],
  ['/resumen',ClipboardList,'Resumen del día',STAFF,<Resumen/>]]

function Layout(){
  const {profile}=useAuth(),items=MENU.filter(m=>m[3].includes(profile.role))
  const nombre=m=>profile.role==='paciente'&&m[5]?m[5]:m[2]
  return <div className="min-h-screen md:flex">
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="flex items-center gap-3 p-6">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-600"><svg viewBox="0 0 24 24" className="h-6 w-6 fill-white"><path d="M12 5.5c-1.5-1.5-4-1.5-5.5 0C5 7 5.5 9 6 11c.5 2 .5 4 1 6 .3 1.3 1.7 1.3 2 0 .4-1.5.6-3 3-3s2.6 1.5 3 3c.3 1.3 1.7 1.3 2 0 .5-2 .5-4 1-6 .5-2 1-4-.5-5.5-1.5-1.5-4-1.5-5.5 0z"/></svg></div>
        <div><div className="text-lg font-extrabold leading-tight text-teal-600">DentaCita</div><div className="text-xs text-slate-500">Citas odontológicas</div></div>
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {items.map(m=>{const I=m[1];return <NavLink key={m[0]} to={m[0]} className={a=>`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold ${a.isActive?'bg-teal-600 text-white':'text-slate-600 hover:bg-teal-50'}`}><I className="h-5 w-5"/>{nombre(m)}</NavLink>})}
      </nav>
      <div className="mt-auto border-t border-slate-200 p-4">
        <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-teal-50 font-bold text-teal-900">{(profile.full_name||'?')[0].toUpperCase()}</div>
          <div className="min-w-0"><div className="truncate text-sm font-semibold">{profile.full_name}</div><div className="text-xs text-slate-500">{ROL[profile.role]}</div></div></div>
        <button className="mt-3 flex items-center gap-3 px-1 py-1.5 text-sm text-slate-600 hover:text-teal-700" onClick={()=>sb.auth.signOut()}><LogOut className="h-5 w-5"/>Cerrar sesión</button>
      </div>
    </aside>
    <main className="min-w-0 flex-1 p-4 pb-24 md:p-8">
      <div className="mb-4 flex items-center justify-between md:hidden"><span className="text-xl font-extrabold text-teal-600">DentaCita</span><button className="flex items-center gap-1 text-sm text-slate-600" onClick={()=>sb.auth.signOut()}><LogOut className="h-4 w-4"/>Salir</button></div>
      <Routes>
        {items.map(m=><Route key={m[0]} path={m[0].slice(1)} element={m[4]}/>)}
        <Route path="*" element={<Navigate to="/inicio" replace/>}/>
      </Routes>
    </main>
    <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-slate-200 bg-white py-1.5 md:hidden">
      {items.map(m=>{const I=m[1];return <NavLink key={m[0]} to={m[0]} className={a=>`flex w-full flex-col items-center gap-0.5 px-1 py-1 text-[10px] ${a.isActive?'font-bold text-teal-600':'text-slate-500'}`}><I className="h-5 w-5"/><span className="max-w-full truncate">{nombre(m)}</span></NavLink>})}
    </nav>
  </div>
}

export default function App(){
  const [s,setS]=useState(undefined),[profile,setP]=useState(undefined),[err,setErr]=useState(''),nav=useNavigate()
  useEffect(()=>{
    sb.auth.getSession().then(({data})=>setS(data.session))
    const {data:{subscription}}=sb.auth.onAuthStateChange((e,ses)=>{setS(ses);if(e==='PASSWORD_RECOVERY')nav('/nueva-clave')})
    return()=>subscription.unsubscribe()
  },[])
  const uid=s?.user?.id
  useEffect(()=>{
    if(!uid){setP(null);return}
    setP(undefined);setErr('')
    sb.from('profiles').select('*').eq('id',uid).single().then(({data,error})=>{
      if(error){console.error('PERFIL:',error);setErr(error.message)}
      setP(data||null)
    })
  },[uid])
  if(s===undefined||profile===undefined)return <p className="p-8 text-center text-slate-500">Cargando…</p>
  if(s&&!profile)return <div className="mx-auto max-w-md p-8 text-center">
    <p className="font-semibold text-slate-700">No se pudo cargar tu perfil.</p>
    {err&&<p className="mt-2 rounded bg-rose-50 p-2 text-sm text-rose-700">{err}</p>}
    <button className="mt-4 text-teal-700 underline" onClick={()=>sb.auth.signOut()}>Cerrar sesión</button>
  </div>
  if(!s)return <Routes>
    <Route path="/registro" element={<Sesion m="registro"/>}/>
    <Route path="/recuperar" element={<Sesion m="recuperar"/>}/>
    <Route path="*" element={<Sesion m="login"/>}/>
  </Routes>
  return <Auth.Provider value={{profile,session:s}}><Routes>
    <Route path="/nueva-clave" element={<Sesion m="nueva"/>}/>
    <Route path="*" element={<Layout/>}/>
  </Routes></Auth.Provider>
}
