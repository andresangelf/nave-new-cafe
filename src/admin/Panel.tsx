import { useMemo, useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, Lock, Menu, X } from 'lucide-react'
import { addDays } from 'date-fns'
import { BotonTema, Logo } from '../components/Chrome'
import { DemoBanner } from '../components/DemoBanner'
import { Cargando, Sk } from '../components/Skeleton'
import { SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { reservasDelDia, type Bloqueo, type Reserva } from '../lib/demo'
import { corto, dur, fromIso, hora, iso, largo, hoy, minutosAhora, esHoy } from '../lib/fechas'
import { useCarga } from '../hooks/useCarga'

export function PanelLayout({ rol }: { rol: 'Admin' | 'Host' }) {
  const links = rol === 'Admin' ? [['/admin', 'Calendario'], ['/admin/reservas', 'Reservas'], ['/admin/bloqueos', 'Bloqueos'], ['/admin/salas', 'Salas'], ['/admin/equipo', 'Equipo']] : [['/host', 'Hoy'], ['/host/calendario', 'Calendario'], ['/host/bloqueos', 'Bloqueos']]
  const [menu, setMenu] = useState(false)
  return (<>
    <DemoBanner />
    <header className="enc"><div className="contenedor enc-fila">
      <Logo extra={rol.toUpperCase()} />
      <nav className="enc-nav panel-nav" aria-label={`Panel de ${rol}`}>{links.map(([to, t]) => <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'activo' : '')}>{t}</NavLink>)}<BotonTema /><Link to="/">Salir</Link></nav>
      <span className="enc-tema-m"><BotonTema /></span><button className="icono enc-menu" aria-label="Menú" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={24} /> : <Menu size={24} />}</button>
    </div>{menu && <div className="menu-movil">{links.map(([to, t]) => <NavLink key={to} to={to} end onClick={() => setMenu(false)}>{t}</NavLink>)}<Link to="/">Salir</Link></div>}</header>
    <main className="contenedor panel"><Outlet /></main>
  </>)
}

type Item = { key: string; sala: string; desde: number; fin: number; titulo: string; sub: string; bloqueo?: boolean }
function itemsDelDia(fecha: string, extra: Reserva[], bloqueos: Bloqueo[]): Item[] {
  const rs = [...reservasDelDia(fecha), ...extra.filter(r => r.fecha === fecha)].map<Item>(r => ({ key: r.id, sala: r.sala, desde: r.desde, fin: r.desde + r.horas * 60, titulo: r.nombre, sub: `${hora(r.desde, false)} a ${hora(r.desde + r.horas * 60, false)}` }))
  const bs = bloqueos.filter(b => fecha >= b.fecha && fecha <= b.hasta).flatMap(b => b.salas.map<Item>(s => ({ key: b.id + s, sala: s, desde: b.desde ?? 7 * 60, fin: b.hastaMin ?? 19 * 60, titulo: b.motivo, sub: b.desde == null ? 'Todo el día' : `${hora(b.desde, false)} a ${hora(b.hastaMin!, false)}`, bloqueo: true })))
  return [...rs, ...bs]
}

export function Calendario() {
  const { reservas, bloqueos } = useApp()
  const [dia, setDia] = useState(hoy()), [vista, setVista] = useState<'dia' | 'semana'>('dia'), [abierto, setAbierto] = useState(false)
  const f = iso(dia), cargando = useCarga(600, f + vista)
  const items = useMemo(() => itemsDelDia(f, reservas, bloqueos), [f, reservas, bloqueos])
  const H0 = 7 * 60, H1 = 19 * 60, pct = (m: number) => ((m - H0) / (H1 - H0)) * 100
  return (<>
    <div className="panel-top">
      <div className="nav-dia"><button className="icono borde" onClick={() => setDia(addDays(dia, vista === 'dia' ? -1 : -7))} aria-label="Anterior"><ChevronLeft size={18} /></button>
        <button className="icono borde" onClick={() => setDia(addDays(dia, vista === 'dia' ? 1 : 7))} aria-label="Siguiente"><ChevronRight size={18} /></button>
        <h1 className="titulo-40 hide-m">{esHoy(dia) ? 'Hoy, ' : ''}{largo(dia).toLowerCase()}</h1><h1 className="titulo-40 show-m dia-m">{esHoy(dia) ? 'Hoy, ' : ''}{corto(dia).toLowerCase()}</h1></div>
      <div className="panel-acc"><div className="seg hide-m"><button className={vista === 'dia' ? 'on' : ''} onClick={() => setVista('dia')}>Día</button><button className={vista === 'semana' ? 'on' : ''} onClick={() => setVista('semana')}>Semana</button></div>
        <button className="btn chico hide-m" onClick={() => setAbierto(true)}>Bloquear salas</button></div>
    </div>
    {cargando ? <Cargando etiqueta="Cargando calendario"><div className="sk-tablero">{SALAS.map(s => <Sk key={s.id} h={46} style={{ marginBottom: 14 }} />)}</div></Cargando> : vista === 'dia' ? (<>
      <div className="cal cal-m show-m">
        <div className="cal-m-horas">{[7, 10, 13, 16].map(h => <span key={h} className="mono ambar">{hora(h * 60, false)}</span>)}</div>
        {SALAS.map(s => { const its = items.filter(i => i.sala === s.id), b = its.filter(i => i.bloqueo), r = its.length - b.length
          return <div key={s.id} className="cal-m-sala"><div className="cal-m-top"><span className="mono sala-t">{s.nombre.split(' ')[0].toUpperCase()}</span><span className="muted">{b.length ? (b[0].sub === 'Todo el día' ? 'Bloqueada todo el día' : `Bloqueada ${b[0].sub.replace(' a ', ' a ')}`) : r ? `${r} ${r === 1 ? 'reserva' : 'reservas'}` : 'Libre'}</span></div>
            <div className="cal-m-pista">{its.map(i => <i key={i.key} className={i.bloqueo ? 'bloq' : ''} style={{ left: `${pct(i.desde)}%`, width: `${pct(i.fin) - pct(i.desde)}%` }} />)}</div></div> })}
      </div>
      <div className="cal hide-m" role="table" aria-label="Calendario del día"><div className="cal-scroll">
        <div className="cal-horas" role="row">{Array.from({ length: 12 }, (_, i) => <span key={i} className="mono ambar" style={{ left: `${pct(H0 + i * 60)}%` }}>{hora(H0 + i * 60, false)}</span>)}</div>
        {SALAS.map(s => <div className="cal-fila" role="row" key={s.id}><span className="mono sala-t cal-sala" role="rowheader">{s.nombre.split(' ')[0].toUpperCase()}</span>
          <div className="cal-pista">{items.filter(i => i.sala === s.id).map(i => <div key={i.key} className={`cal-item ${i.bloqueo ? 'bloq' : ''}`} style={{ left: `${pct(i.desde)}%`, width: `${pct(i.fin) - pct(i.desde)}%` }}><b>{i.titulo}</b><span>{i.sub}</span></div>)}</div></div>)}
        {esHoy(dia) && <div className="cal-ahora" style={{ left: `calc(${pct(minutosAhora())}% * .86 + 14%)` }} aria-label="Ahora" />}
      </div></div></>) : (
      <div className="semana">{Array.from({ length: 7 }, (_, i) => { const d = addDays(dia, i), its = itemsDelDia(iso(d), reservas, bloqueos); return <button key={i} className="sem-dia" onClick={() => { setDia(d); setVista('dia') }}><b>{corto(d)}</b><span className="suave">{its.filter(x => !x.bloqueo).length} reservas</span><span className="suave">{its.filter(x => x.bloqueo).length} bloqueos</span></button> })}</div>)}
    <button className="btn grande-btn show-m" style={{ marginTop: 24 }} onClick={() => setAbierto(true)}>Bloquear salas</button>
    <p className="panel-pie suave hide-m"><span>Tocá una hora libre para reservar o bloquear.</span><span><Lock size={16} /> Próximo cierre: jueves 24 y viernes 25, todas las salas</span></p>
    {abierto && <Bloquear onCerrar={() => setAbierto(false)} dia={f} />}
  </>)
}

function Bloquear({ onCerrar, dia }: { onCerrar: () => void; dia: string }) {
  const { agregarBloqueo, reservas } = useApp()
  const [sel, setSel] = useState<string[]>(SALAS.map(s => s.id)), [cuando, setCuando] = useState<'horas' | 'dia' | 'varios'>('varios')
  const [desde, setDesde] = useState('2026-12-24'), [hasta, setHasta] = useState('2026-12-25'), [h0, setH0] = useState(13 * 60), [h1, setH1] = useState(15 * 60), [motivo, setMotivo] = useState('Feriado'), [nota, setNota] = useState('')
  const f0 = cuando === 'varios' ? desde : dia, f1 = cuando === 'varios' ? hasta : dia
  const choque = reservasDelDia(f0).concat(reservas).filter(r => sel.includes(r.sala) && r.fecha >= f0 && r.fecha <= f1 && (cuando !== 'horas' || (r.desde < h1 && r.desde + r.horas * 60 > h0)))
  const todas = sel.length === SALAS.length
  return (<div className="drawer-fondo" onClick={onCerrar}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Bloquear salas" onClick={e => e.stopPropagation()}>
    <div className="drawer-top"><h2>Bloquear salas</h2><button className="icono" onClick={onCerrar} aria-label="Cerrar"><X size={24} /></button></div>
    <p className="h-s">¿Qué salas?</p>
    <label className={`check-caja ${todas ? 'on' : ''}`}><input type="checkbox" checked={todas} onChange={e => setSel(e.target.checked ? SALAS.map(s => s.id) : [])} /><Check size={16} />Todas las salas</label>
    <div className="dos">{SALAS.map(s => <label key={s.id} className={`check-caja ${sel.includes(s.id) ? 'on' : ''}`}><input type="checkbox" checked={sel.includes(s.id)} onChange={() => setSel(sel.includes(s.id) ? sel.filter(x => x !== s.id) : [...sel, s.id])} /><Check size={16} />{s.nombre}</label>)}</div>
    <p className="h-s">¿Cuándo?</p>
    <div className="tres">{([['horas', 'Por horas'], ['dia', 'Un día'], ['varios', 'Varios días']] as const).map(([k, t]) => <button key={k} className={`opcion ${cuando === k ? 'elegida' : ''}`} onClick={() => setCuando(k)}>{t}</button>)}</div>
    {cuando === 'varios' && <div className="dos"><label className="campo"><span>Desde</span><input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label><label className="campo"><span>Hasta</span><input type="date" min={desde} value={hasta} onChange={e => setHasta(e.target.value)} /></label></div>}
    {cuando === 'horas' && <div className="dos"><label className="campo"><span>Desde</span><select value={h0} onChange={e => setH0(+e.target.value)}>{Array.from({ length: 24 }, (_, i) => 7 * 60 + i * 30).map(m => <option key={m} value={m}>{hora(m)}</option>)}</select></label><label className="campo"><span>Hasta</span><select value={h1} onChange={e => setH1(+e.target.value)}>{Array.from({ length: 24 }, (_, i) => 7.5 * 60 + i * 30).map(m => <option key={m} value={m}>{hora(m)}</option>)}</select></label></div>}
    <div className="dos"><label className="campo"><span>Motivo</span><select value={motivo} onChange={e => setMotivo(e.target.value)}>{['Feriado', 'Mantenimiento', 'Evento privado', 'Otro'].map(m => <option key={m}>{m}</option>)}</select></label><label className="campo"><span>Nota, opcional</span><input value={nota} onChange={e => setNota(e.target.value)} /></label></div>
    <div className="resumen-bloq"><p className="mono ambar grande">{corto(fromIso(f0)).toUpperCase()}{f1 !== f0 && <> <small>a</small> {corto(fromIso(f1)).toUpperCase()}</>}</p>
      <p>{sel.length} {sel.length === 1 ? 'sala' : 'salas'}, {cuando === 'horas' ? `de ${hora(h0)} a ${hora(h1)}` : 'todo el día'}</p>
      <p className="muted">{choque.length ? <>Ya hay {choque.length} {choque.length === 1 ? 'reserva' : 'reservas'} en ese horario: {choque.slice(0, 2).map(r => r.nombre).join(', ')}. Se respetan: bloquear nunca cancela una reserva.</> : 'No hay reservas en esas fechas.'}</p></div>
    <button className="btn grande-btn" disabled={!sel.length || h1 <= h0} onClick={() => { agregarBloqueo({ id: crypto.randomUUID(), salas: sel, fecha: f0, hasta: f1, desde: cuando === 'horas' ? h0 : undefined, hastaMin: cuando === 'horas' ? h1 : undefined, motivo, nota, por: 'Admin' }); onCerrar() }}>Bloquear {sel.length} {sel.length === 1 ? 'sala' : 'salas'}</button>
  </aside></div>)
}

export function Bloqueos() {
  const { bloqueos, quitarBloqueo } = useApp(); const [quitar, setQuitar] = useState<Bloqueo | null>(null), [nuevo, setNuevo] = useState(false), cargando = useCarga(500)
  return (<>
    <div className="panel-top"><h1 className="titulo-40">Bloqueos</h1><button className="btn chico" onClick={() => setNuevo(true)}>Bloquear salas</button></div>
    {cargando ? <Cargando>{[0, 1, 2].map(i => <Sk key={i} h={64} style={{ marginBottom: 12 }} />)}</Cargando> : bloqueos.length === 0 ? <p className="suave">No hay bloqueos activos.</p> : (
      <ul className="lista">{bloqueos.map(b => <li key={b.id}><div><b>{b.motivo}</b><p className="suave">{b.salas.length === SALAS.length ? 'Todas las salas' : b.salas.map(s => SALAS.find(x => x.id === s)!.nombre).join(', ')}</p></div>
        <div><p>{corto(fromIso(b.fecha))}{b.hasta !== b.fecha && <> a {corto(fromIso(b.hasta))}</>}</p><p className="suave">{b.desde == null ? 'Todo el día' : `${hora(b.desde)} a ${hora(b.hastaMin!)}`} · lo puso {b.por}</p></div>
        <button className="btn sec chico" onClick={() => setQuitar(b)}>Quitar</button></li>)}</ul>)}
    {quitar && <div className="drawer-fondo centro-modal" onClick={() => setQuitar(null)}><div className="modal" role="alertdialog" aria-modal="true" onClick={e => e.stopPropagation()}><h2>¿Quitar este bloqueo?</h2><p className="suave">{quitar.motivo}: las salas vuelven a poder reservarse.</p><div className="acciones"><button className="btn" onClick={() => { quitarBloqueo(quitar.id); setQuitar(null) }}>Sí, quitar</button><button className="btn sec" onClick={() => setQuitar(null)}>Mejor no</button></div></div></div>}
    {nuevo && <Bloquear onCerrar={() => setNuevo(false)} dia={iso(hoy())} />}
  </>)
}

export function Reservas() {
  const { reservas } = useApp(), cargando = useCarga(500), f = iso(hoy())
  const todas = [...reservasDelDia(f), ...reservas].sort((a, b) => a.desde - b.desde)
  return (<><div className="panel-top"><h1 className="titulo-40">Reservas</h1></div>
    {cargando ? <Cargando>{[0, 1, 2, 3].map(i => <Sk key={i} h={52} style={{ marginBottom: 10 }} />)}</Cargando> : (
      <div className="tabla-w"><table className="tabla"><thead><tr><th>Hora</th><th>A nombre de</th><th>Sala</th><th>Total</th></tr></thead><tbody>{todas.map(r => { const s = SALAS.find(x => x.id === r.sala)!; return <tr key={r.id}><td className="mono">{hora(r.desde, false)}</td><td>{r.nombre}<br /><small className="suave">{r.personas} personas</small></td><td>{s.nombre}<br /><small className="suave">{dur(r.horas).split(' · ')[0]}</small></td><td>${s.precioHora * r.horas}</td></tr> })}</tbody></table></div>)}</>)
}
export function SalasAdmin() {
  const cargando = useCarga(450)
  return (<><div className="panel-top"><h1 className="titulo-40">Salas</h1></div>{cargando ? <Cargando>{[0, 1, 2].map(i => <Sk key={i} h={64} style={{ marginBottom: 12 }} />)}</Cargando> : (
    <ul className="lista">{SALAS.map(s => <li key={s.id}><img src={s.fotos[0]} alt="" className="mini" /><div><b>{s.nombre}</b><p className="suave">Hasta {s.personas} personas</p></div><div><p>${s.precioHora} / hora</p><p className="suave">{s.duraciones.map(h => h + ' h').join(' · ')}</p></div></li>)}</ul>)}</>)
}
export function Equipo() {
  const filas = [['Ángel', 'Admin', 'Todo'], ['Andrea (demo)', 'Host', 'Calendario, llegadas y pagos, crear/mover/cancelar reservas, bloquear salas'], ['Marcos (demo)', 'Host', 'Calendario, llegadas y pagos, crear/mover/cancelar reservas, bloquear salas']]
  return (<><div className="panel-top"><h1 className="titulo-40">Equipo y permisos</h1></div><p className="suave">Propuesta pendiente de confirmar: solo admin cambia precios, fotos, datos de las salas y personas. Nombres inventados.</p>
    <ul className="lista">{filas.map(([n, r, p]) => <li key={n}><b>{n}</b><span className="etiqueta">{r}</span><span className="suave">{p}</span></li>)}</ul></>)
}

export function HostHoy() {
  const { reservas, bloqueos, setUltima } = useApp(); void setUltima; const nav = useNavigate()
  const f = iso(hoy()), cargando = useCarga(600)
  const [estado, setEstado] = useState<Record<string, string>>({})
  const todas = [...reservasDelDia(f), ...reservas.filter(r => r.fecha === f)].sort((a, b) => a.desde - b.desde)
  const ahora = minutosAhora()
  const st = (r: Reserva) => estado[r.id] ?? (r.desde + r.horas * 60 <= ahora ? 'terminó' : r.desde <= ahora ? 'en sala' : 'pendiente')
  const sit = (id: string) => { const it = itemsDelDia(f, reservas, bloqueos).filter(i => i.sala === id && i.desde <= ahora && i.fin > ahora); const sig = itemsDelDia(f, reservas, bloqueos).filter(i => i.sala === id && i.desde > ahora).sort((a, b) => a.desde - b.desde)[0]
    return it[0] ? (it[0].bloqueo ? ['Bloqueada', it[0].fin >= 19 * 60 ? 'todo el día' : `hasta las ${hora(it[0].fin, false)}`] : ['Ocupada', `hasta las ${hora(it[0].fin, false)}`]) : ['Libre', sig ? `hasta las ${hora(sig.desde, false)}` : 'resto del día'] }
  return (<>
    <div className="panel-top"><h1 className="titulo-40">Hoy, {largo(hoy()).toLowerCase()}</h1><div className="panel-acc panel-acc-m"><button className="btn sec chico" onClick={() => nav('/host/bloqueos')}>Bloquear salas</button><button className="btn chico" onClick={() => nav('/')}>Nueva reserva</button></div></div>
    <div className="host-grid">
      {cargando ? <Cargando>{[0, 1, 2, 3, 4].map(i => <Sk key={i} h={64} style={{ marginBottom: 10 }} />)}</Cargando> : (<>
        <ul className="host-m show-m">{todas.map(r => { const s = SALAS.find(x => x.id === r.sala)!, e = st(r); return <li key={r.id}><div className="host-m-fila"><span className="mono hora-t2">{hora(r.desde, false)}</span><div><b>{r.nombre}</b><p className="suave">{s.nombre}, hasta {hora(r.desde + r.horas * 60, false)}</p></div>{e === 'terminó' ? <span className="etiqueta suave">Terminó</span> : e === 'en sala' || e === 'pagada' ? <span className="etiqueta osc">En la sala</span> : <span>${s.precioHora * r.horas}</span>}</div>
          {e === 'pendiente' && <button className="btn sec grande-btn" onClick={() => setEstado({ ...estado, [r.id]: 'pagada' })}>Llegó y pagó</button>}</li> })}</ul>
        <div className="tabla-w hide-m"><table className="tabla"><thead><tr><th>Hora</th><th>A nombre de</th><th>Sala</th><th>Total</th><th /></tr></thead><tbody>{todas.map(r => { const s = SALAS.find(x => x.id === r.sala)!, e = st(r); return <tr key={r.id}><td className="mono hora-t2">{hora(r.desde, false)}</td><td>{r.nombre}<br /><small className="suave">{r.personas} personas</small></td><td>{s.nombre}<br /><small className="suave">Hasta {hora(r.desde + r.horas * 60, false)}</small></td><td>${s.precioHora * r.horas}</td>
          <td>{e === 'terminó' ? <span className="etiqueta suave">Terminó</span> : e === 'en sala' || e === 'pagada' ? <span className="etiqueta osc">En la sala</span> : <button className="btn sec chico" onClick={() => setEstado({ ...estado, [r.id]: 'pagada' })}>Llegó y pagó</button>}</td></tr> })}</tbody></table></div></>)}
      <aside className="resumen"><p className="resumen-timer" style={{ justifyContent: 'space-between' }}><span>Salas ahora</span><b className="mono ambar">{hora(ahora, false)}</b></p>
        {SALAS.map(s => { const [a, b] = sit(s.id); return <div className="ahora-fila" key={s.id}><span className="mono sala-t">{s.nombre.split(' ')[0].toUpperCase()}</span><span style={{ textAlign: 'right' }}><b className={a === 'Libre' ? 'ambar' : ''}>{a}</b><br /><small className="muted">{b}</small></span></div> })}</aside>
    </div></>)
}
