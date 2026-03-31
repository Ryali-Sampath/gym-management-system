import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Comunicaciones(){
  const [alumnos,setAlumnos]=useState([])
  const [items,setItems]=useState([])
  const [form,setForm]=useState({ alcance:'INDIVIDUAL', alumno_id:'', texto:'', programar:'', todos:false })
  const [err,setErr]=useState(''); const [ok,setOk]=useState('')

  useEffect(()=>{ api.get('/alumnos').then(setAlumnos); load() },[])
  const load=()=>api.get('/comunicaciones').then(setItems)

  const submit=async(e)=>{
    e.preventDefault(); setErr(''); setOk('')
    try{
      const body = { ...form }
      if(form.alcance !== 'INDIVIDUAL'){ body.alumno_id = null; body.todos = form.alcance==='GLOBAL' }
      if(!form.programar) body.programar = null
      await api.post('/comunicaciones/enviar', body)
      setOk('OK'); setForm({ alcance:'INDIVIDUAL', alumno_id:'', texto:'', programar:'', todos:false }); load()
    }catch(e){ setErr(e.message) }
  }

  return (
    <div>
      <div className="topbar"><h1>Comunicaciones</h1></div>
      <div className="card">
        <form className="form" onSubmit={submit}>
          <div>
            <label>Alcance</label>
            <select className="select" value={form.alcance} onChange={e=>setForm({...form,alcance:e.target.value, todos:e.target.value==='GLOBAL'})}>
              <option value="INDIVIDUAL">Individual</option>
              <option value="GLOBAL">Difusión a todos</option>
              <option value="CUMPLE">Cumpleañeros (hoy / hora programada)</option>
            </select>
          </div>
          {form.alcance==='INDIVIDUAL' && (
            <div>
              <label>Alumno</label>
              <select className="select" value={form.alumno_id} onChange={e=>setForm({...form,alumno_id:e.target.value})}>
                <option value="">-- Elegir --</option>
                {alumnos.map(a=>(<option key={a.id} value={a.id}>{a.Usuario?.nombre}</option>))}
              </select>
            </div>
          )}
          <div className="full">
            <label>Mensaje</label>
            <textarea className="input" rows="3" value={form.texto} onChange={e=>setForm({...form,texto:e.target.value})}></textarea>
          </div>
          <div>
            <label>Programar (opcional)</label>
            <input type="datetime-local" className="input" value={form.programar} onChange={e=>setForm({...form,programar:e.target.value})} />
          </div>
          <div className="form-actions">
            <button className="btn primary">Enviar</button>
            {ok && <span style={{color:'var(--ok)'}}> {ok} </span>}
            {err && <span style={{color:'var(--danger)'}}> {err} </span>}
          </div>
        </form>
      </div>

      <div className="hr"></div>
      <div className="card">
        <h3>Historial</h3>
        <table className="table">
          <thead><tr><th>Fecha</th><th>Alcance</th><th>Alumno</th><th>Estado</th><th>Programado</th><th>Contenido</th></tr></thead>
          <tbody>
            {items.map(i=>(
              <tr key={i.id}>
                <td>{new Date(i.created_at||i.createdAt).toLocaleString()}</td>
                <td>{i.alcance}</td>
                <td>{i.Alumno?.Usuario?.nombre || '-'}</td>
                <td>{i.estado}</td>
                <td>{i.programado_para ? new Date(i.programado_para).toLocaleString() : '-'}</td>
                <td>{i.contenido}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
