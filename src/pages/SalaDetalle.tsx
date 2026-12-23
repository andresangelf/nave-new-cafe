import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Armchair, Coffee, Presentation, Snowflake, Tv, Wifi, TriangleAlert, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Encabezado, Pie } from '../components/Chrome'
import { Select } from '../components/Campos'
import { SelectorFechaHora } from '../components/SelectorFechaHora'
import { Cargando, Sk } from '../components/Skeleton'
import { SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { ocupada } from '../lib/demo'
import { dur, fromIso, hora, iso, hoy, largo } from '../lib/fechas'
import { useCarga } from '../hooks/useCarga'
import { PERSONAS } from './Inicio'

const INCLUYE = [[Tv, 'Televisión'], [Snowflake, 'Aire acondicionado'], [Presentation, 'Pizarra y plumones'], [Armchair, 'Mesas y sillas modificables'], [Wifi, 'WiFi'], [Coffee, 'Agua y café']] as const

export default function SalaDetalle() {
  const { id } = useParams(); const nav = useNavigate()
  const sala = SALAS.find(s => s.id === id)
  const { busqueda: b, setBusqueda, bloqueos, reservas, setSala } = useApp()
  const [abierto, setAbierto] = useState(false), [foto, setFoto] = useState<string | null>(null), [pag, setPag] = useState(1)
  const cargando = useCarga(650, id)
  const fecha = b.fecha || iso(hoy())
  const v = { fecha, desde: b.desde, horas: sala?.duraciones.includes(b.horas) ? b.horas : sala?.duraciones[0] ?? 1 }
  const personas = sala ? Math.min(b.personas, sala.personas) : b.personas
  const libre = useMemo(() => sala ? !ocupada(sala, fecha, v.desde, v.horas, bloqueos, reservas) : false, [sala, fecha, v.desde, v.horas, bloqueos, reservas])
  const alt = useMemo(() => {
    if (!sala || libre) return null
    const otraHora = Array.from({ length: 24 }, (_, i) => 7 * 60 + i * 30).find(m => m > v.desde && !ocupada(sala, fecha, m, v.horas, bloqueos, reservas))
    const otraSala = SALAS.find(s => s.id !== sala.id && s.personas >= personas && s.duraciones.includes(v.horas) && !ocupada(s, fecha, v.desde, v.horas, bloqueos, reservas))
    return { otraHora, otraSala }
  }, [sala, libre, v.desde, v.horas, fecha, bloqueos, reservas, personas])
  if (!sala) return <Navigate to="/" replace />
  const total = sala.precioHora * v.horas
  const cambiar = (n: Partial<typeof v>) => setBusqueda({ ...b, fecha, ...n })
  return (
    <>
      <Encabezado />
      <main className="contenedor sala">
        <Link to="/salas" className="volver"><ArrowLeft size={18} /> Salas libres</Link>
        <div className="sala-top"><div><p className="eyebrow muted">{sala.codigo}</p><h1 className="titulo-64">{sala.nombre}</h1></div><p className="suave grande"><span className="hide-m">Hasta {sala.personas} personas · Planta baja</span><span className="show-m">Hasta {sala.personas} personas · ${sala.precioHora} / hora</span></p></div>
        <div className="sala-grid">
          <div className="galeria" onScroll={e => { const el = e.currentTarget; setPag(Math.round(el.scrollLeft / el.clientWidth) + 1) }}>{cargando ? <Sk className="foto" style={{ aspectRatio: '10/7' }} /> : sala.fotos.map((f, i) => (
            <button key={f} className={i === 0 ? 'g-principal' : ''} onClick={() => setFoto(f)} aria-label={`Ampliar foto ${i + 1} de ${sala.nombre}`}><img src={f} alt={`${sala.nombre}, foto ${i + 1}`} loading={i ? 'lazy' : 'eager'} /></button>))}{sala.fotos.length > 1 && <span className="contador show-m" aria-hidden>{pag} de {sala.fotos.length}</span>}</div>
          <aside className="caja-reserva">
            {cargando ? <Cargando><Sk h={28} w="40%" /><Sk h={56} style={{ margin: '24px 0' }} /><Sk h={56} /><Sk h={56} style={{ marginTop: 16 }} /></Cargando> : (<>
              <p className="precio hide-m">${sala.precioHora}<small> / hora</small></p>
              <div className="campo"><span>¿Qué día?</span>
                <button type="button" className="sel-boton" aria-haspopup="dialog" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>{largo(fromIso(fecha))}<ChevronDown size={18} /></button></div>
              <div className="dos">
                <button type="button" className="campo sel-boton-c" onClick={() => setAbierto(true)}><span>¿A qué hora?</span><b className="sel-boton">{hora(v.desde)}<ChevronDown size={18} /></b></button>
                <button type="button" className="campo sel-boton-c" onClick={() => setAbierto(true)}><span>¿Cuánto tiempo?</span><b className="sel-boton">{dur(v.horas).split(' · ')[0]}<ChevronDown size={18} /></b></button>
              </div>
              {abierto && <SelectorFechaHora sala={sala} valor={v} onChange={cambiar} bloqueos={bloqueos} extra={reservas} onCerrar={() => setAbierto(false)} />}
              <Select etiqueta="¿Cuántos son?" value={personas} onChange={e => setBusqueda({ ...b, fecha, personas: +e.target.value })}>{PERSONAS.filter(n => n <= sala.personas).map(n => <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>)}</Select>
              {!libre && <div className="aviso" role="alert"><TriangleAlert size={20} /><div><b>Esa hora se acaba de ocupar.</b>{' '}
                {alt?.otraHora != null && <>Tienes libre a las {hora(alt.otraHora)}{alt.otraSala ? ', o ' : '.'}</>}
                {alt?.otraSala && <>la misma hora en <button className="enlace" onClick={() => nav(`/sala/${alt.otraSala!.id}`)}>{alt.otraSala.nombre}</button>.</>}
                {alt?.otraHora != null && <> <button className="enlace" onClick={() => cambiar({ desde: alt.otraHora })}>Usar {hora(alt.otraHora)}</button></>}</div></div>}
              <div className="total hide-m"><span className="suave">{dur(v.horas).split(' · ')[0]} × ${sala.precioHora}</span><b>${total}</b></div>
              <button className="btn grande-btn hide-m" disabled={!libre} onClick={() => { setSala(sala.id); setBusqueda({ ...b, fecha, personas, horas: v.horas }); nav('/confirmar') }}>Reservar por ${total}</button>
              <p className="suave centro hide-m">Sin crear cuenta. Pagas en el local.</p></>)}
          </aside>
        </div>
        <section className="incluye"><h2>Incluye</h2><ul>{INCLUYE.map(([I, t]) => <li key={t}><I size={22} />{t}</li>)}</ul></section>
      </main>
      <div className="barra-m show-m"><div><b>${total}</b><small>{dur(v.horas).split(' · ')[0]}</small></div><button className="btn" disabled={!libre || cargando} onClick={() => { setSala(sala.id); setBusqueda({ ...b, fecha, personas, horas: v.horas }); nav('/confirmar') }}>Reservar</button></div>
      {foto && (() => { const i = sala.fotos.indexOf(foto), n = sala.fotos.length, ir = (d: number) => setFoto(sala.fotos[(i + d + n) % n])
        return <div className="visor" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={() => setFoto(null)} onKeyDown={e => { if (e.key === 'Escape') setFoto(null); if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1) }} tabIndex={-1} ref={el => el?.focus()}>
          <button className="icono cerrar" aria-label="Cerrar" onClick={() => setFoto(null)}><X size={28} /></button>
          {n > 1 && <button className="icono visor-flecha izq" aria-label="Foto anterior" onClick={e => { e.stopPropagation(); ir(-1) }}><ChevronLeft size={28} /></button>}
          <img src={foto} alt="" onClick={e => e.stopPropagation()} />
          {n > 1 && <button className="icono visor-flecha der" aria-label="Foto siguiente" onClick={e => { e.stopPropagation(); ir(1) }}><ChevronRight size={28} /></button>}
          <p className="visor-n">{i + 1} de {n}</p></div> })()}
      <Pie />
    </>
  )
}
