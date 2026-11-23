import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {sb,inp,btn} from './lib'
const CODIGOS=['+57','+1','+52','+34','+54','+56','+51','+58','+593','+507']
const T={login:'Iniciar sesión',registro:'Crear cuenta',recuperar:'Recuperar contraseña',nueva:'Guardar nueva contraseña'}

export default function Sesion({m}){
  const [f,setF]=useState({nombre:'',correo:'',clave:'',cod:'+57',tel:'',rol:'paciente',ok:false})
  const [msg,setMsg]=useState(''),[bus,setBus]=useState(false),nav=useNavigate()
  const set=k=>e=>setF({...f,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value})
  async function enviar(e){
    e.preventDefault();setBus(true);setMsg('')
    let r
    if(m==='login')r=await sb.auth.signInWithPassword({email:f.correo,password:f.clave})
    else if(m==='registro')r=await sb.auth.signUp({email:f.correo,password:f.clave,options:{data:{full_name:f.nombre,phone:f.cod+f.tel.replace(/\D/g,''),role:f.rol}}})
    else if(m==='recuperar')r=await sb.auth.resetPasswordForEmail(f.correo,{redirectTo:location.origin+location.pathname})
    else r=await sb.auth.updateUser({password:f.clave})
    setBus(false)
    if(r.error)return setMsg(r.error.message)
    if(m==='registro'&&!r.data.session)setMsg('Revisa tu correo para confirmar la cuenta.')
    if(m==='recuperar')setMsg('Te enviamos un enlace para restablecer tu contraseña.')
    if(m==='nueva')nav('/agenda')
  }
  return <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-teal-500 to-teal-700 p-4">
    <form onSubmit={enviar} className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-xl">
      <h1 className="text-center text-3xl font-bold text-teal-600">🦷 DentaCita</h1>
      <h2 className="text-center text-slate-600">{T[m]}</h2>
      {m==='registro'&&<input className={inp} placeholder="Nombre completo" required value={f.nombre} onChange={set('nombre')}/>}
      {m!=='nueva'&&<input className={inp} type="email" placeholder="Correo electrónico" required value={f.correo} onChange={set('correo')}/>}
      {m!=='recuperar'&&<input className={inp} type="password" placeholder="Contraseña (mínimo 6 caracteres)" minLength={6} required value={f.clave} onChange={set('clave')}/>}
      {m==='registro'&&<>
        <div className="flex gap-2">
          <select className="rounded-lg border border-slate-300 bg-white px-2" value={f.cod} onChange={set('cod')}>{CODIGOS.map(c=><option key={c}>{c}</option>)}</select>
          <input className={inp} type="tel" placeholder="Teléfono" required value={f.tel} onChange={set('tel')}/>
        </div>
        <select className={inp} value={f.rol} onChange={set('rol')}><option value="paciente">Paciente</option><option value="odontologo">Odontólogo</option><option value="recepcion">Recepción</option></select>
        <label className="flex gap-2 text-sm text-slate-600"><input type="checkbox" required checked={f.ok} onChange={set('ok')}/>Autorizo el tratamiento de mis datos personales (Ley 1581 de 2012)</label>
      </>}
      {msg&&<p className="text-sm font-medium text-slate-700">{msg}</p>}
      <button className={btn+' w-full'} disabled={bus}>{T[m]}</button>
      <div className="flex justify-between text-sm text-teal-700">
        {m==='login'?<><Link to="/registro">Crear cuenta</Link><Link to="/recuperar">¿Olvidaste tu contraseña?</Link></>:<Link to="/">Volver a iniciar sesión</Link>}
      </div>
    </form>
  </div>
}
