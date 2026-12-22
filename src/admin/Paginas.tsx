import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { Cargando, Sk } from '../components/Skeleton'
import { SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { reservasDelDia, type Reserva } from '../lib/demo'
import { dur, hora, hoy, iso, largo, minutosAhora, corto, proximosDias } from '../lib/fechas'
import { useCarga } from '../hooks/useCarga'
import { Bloquear, itemsDelDia } from './Panel'

const tel = (r: Reserva) => `0000 ${String(Math.abs([...r.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % 9000 + 1000)}`
function useEstado() {
  const { estados } = useApp(), ahora = minutosAhora(), f = iso(hoy())
  return (r: Reserva) => estados[r.id] ?? (r.fecha < f ? 'terminó' : r.fecha > f ? 'por cobrar' : r.desde + r.horas * 60 <= ahora ? 'terminó' : r.desde <= ahora ? 'en la sala' : 'por cobrar')
}
const Etiqueta = ({ e }: { e: string }) => e === 'terminó' ? <span className="etiqueta suave">Terminó</span> : e === 'en la sala' ? <span className="etiqueta osc">En la sala</span> : <span className="etiqueta borde">Por cobrar</span>
function Toast({ msg, onFin }: { msg: string; onFin: () => void }) { setTimeout(onFin, 2600); return <div className="toast" role="status">{msg}</div> }

/** Detalle de una reserva (Host 2) con liberar sala (Host 3). */
export function ReservaDrawer({ r, onCerrar }: { r: Reserva; onCerrar: () => void }) {
  const { marcar } = useApp(), est = useEstado(), s = SALAS.find(x => x.id === r.sala)!
  const [conf, setConf] = useState(false), [toast, setToast] = useState('')
  const e = est(r)
  return (<>
    <div className="drawer-fondo" onClick={onCerrar}><aside className="drawer" role="dialog" aria-modal="true" aria-label={r.nombre} onClick={ev => ev.stopPropagation()}>
      <div className="drawer-top"><h2>{r.nombre}</h2><button className="icono" onClick={onCerrar} aria-label="Cerrar"><X size={24} /></button></div>
      <div className="resumen-bloq cal-fondo"><p className="mono sala-t ambar grande">{s.nombre.toUpperCase()}</p><p>Hoy de {hora(r.desde)} a {hora(r.desde + r.horas * 60)}</p><p className="muted">{r.personas} personas · {tel(r)}</p></div>
      <dl className="filas"><div><dt>Llegó</dt><dd>{e === 'por cobrar' ? '—' : hora(r.desde - 5)}</dd></div><div><dt>Pagó</dt><dd>{e === 'por cobrar' ? 'Por cobrar' : `$${s.precioHora * r.horas}`}</dd></div></dl>
      {e === 'por cobrar' && <button className="btn grande-btn" style={{ marginBottom: 12 }} onClick={() => { marcar(r.id, 'en la sala'); onCerrar() }}>Llegó y pagó</button>}
      <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: no se envía ningún mensaje.')}>Escribir por WhatsApp</button>
      <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: aquí se elegiría otra hora o sala.')}>Mover a otra hora o sala</button>
      <button className="btn sec grande-btn" onClick={() => setConf(true)}>Liberar la sala ahora</button>
    </aside></div>
    {conf && <div className="drawer-fondo centro-modal" style={{ zIndex: 45 }} onClick={() => setConf(false)}><div className="modal grande-modal" role="alertdialog" aria-modal="true" onClick={ev => ev.stopPropagation()}>
      <h2>¿Liberar {s.nombre} ahora?</h2><p className="suave">{r.nombre} la tiene hasta {hora(r.desde + r.horas * 60, false)}. Si ya salió, la sala queda libre desde las {hora(minutosAhora(), false)}.</p>
      <div className="acciones"><button className="btn" onClick={() => { marcar(r.id, 'terminó'); setConf(false); onCerrar() }}>Liberar {s.nombre}</button><button className="btn sec" onClick={() => setConf(false)}>Volver</button></div></div></div>}
    {toast && <Toast msg={toast} onFin={() => setToast('')} />}
  </>)
}

export function Reservas() {
  const { reservas } = useApp(), nav = useNavigate(), cargando = useCarga(500), est = useEstado()
  const dias = useMemo(() => proximosDias(14), [])
  const [q, setQ] = useState(''), [fecha, setFecha] = useState(iso(hoy())), [sala, setSala] = useState('todas'), [estado, setEstado] = useState('todas'), [ver, setVer] = useState<Reserva | null>(null)
  const todas = useMemo(() => [...reservasDelDia(fecha), ...reservas.filter(r => r.fecha === fecha)].sort((a, b) => a.desde - b.desde)
    .filter(r => (sala === 'todas' || r.sala === sala) && (estado === 'todas' || est(r) === estado) && (!q || (r.nombre + tel(r)).toLowerCase().includes(q.toLowerCase()))), [fecha, reservas, sala, estado, q, est])
  return (<>
    <div className="panel-top"><h1 className="titulo-40">Reservas</h1><button className="btn chico" onClick={() => nav('/')}>Nueva reserva</button></div>
    <div className="filtros">
      <label className="campo"><span>Buscar</span><input placeholder="Nombre o teléfono" value={q} onChange={e => setQ(e.target.value)} /></label>
      <label className="campo"><span>Día</span><select value={fecha} onChange={e => setFecha(e.target.value)}>{[hoy(), ...dias.filter(d => iso(d) !== iso(hoy()))].map(d => <option key={iso(d)} value={iso(d)}>{iso(d) === iso(hoy()) ? 'Hoy, ' : ''}{corto(d).toLowerCase()}</option>)}</select></label>
      <label className="campo"><span>Sala</span><select value={sala} onChange={e => setSala(e.target.value)}><option value="todas">Todas</option>{SALAS.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>
      <label className="campo"><span>Estado</span><select value={estado} onChange={e => setEstado(e.target.value)}><option value="todas">Todas</option><option value="por cobrar">Por cobrar</option><option value="en la sala">En la sala</option><option value="terminó">Terminó</option></select></label>
    </div>
    {cargando ? <Cargando>{[0, 1, 2, 3].map(i => <Sk key={i} h={52} style={{ marginBottom: 10 }} />)}</Cargando> : todas.length === 0 ? <p className="suave">No hay reservas con esos filtros.</p> : (
      <div className="tabla-w"><table className="tabla"><thead><tr><th>Hora</th><th>Sala</th><th>Duración</th><th>A nombre de</th><th>Estado</th><th>Total</th><th /></tr></thead><tbody>{todas.map(r => { const s = SALAS.find(x => x.id === r.sala)!; return <tr key={r.id}><td className="mono hora-t2">{hora(r.desde, false)}</td><td>{s.nombre}</td><td>{dur(r.horas).split(' · ')[0]}</td><td>{r.nombre}<br /><small className="suave">{r.personas} personas · {tel(r)}</small></td><td><Etiqueta e={est(r)} /></td><td>${s.precioHora * r.horas}</td><td><button className="enlace" onClick={() => setVer(r)}>Ver</button></td></tr> })}</tbody></table></div>)}
    {ver && <ReservaDrawer r={ver} onCerrar={() => setVer(null)} />}
  </>)
}

export function SalasAdmin() {
  const { bloqueos } = useApp(), cargando = useCarga(450), [bloq, setBloq] = useState<string | null>(null), [toast, setToast] = useState('')
  const ahora = minutosAhora(), f = iso(hoy())
  const hoyTxt = (id: string) => { const b = itemsDelDia(f, [], bloqueos).find(i => i.sala === id && i.bloqueo && i.fin > ahora - 24 * 60); return b ? (b.sub === 'Todo el día' ? 'Bloqueada todo el día' : `Bloqueada ${b.sub.replace(' a ', ' a ')}`) : 'Se puede reservar' }
  return (<><div className="panel-top"><h1 className="titulo-40">Salas</h1></div>
    {cargando ? <Cargando>{[0, 1, 2].map(i => <Sk key={i} h={56} style={{ marginBottom: 10 }} />)}</Cargando> : (
      <div className="tabla-w"><table className="tabla"><thead><tr><th>Código</th><th>Sala</th><th>Capacidad</th><th>Por hora</th><th>Hoy</th><th /><th /></tr></thead><tbody>{SALAS.map(s => <tr key={s.id}><td className="mono sala-t2">{s.codigo}</td><td>{s.nombre}</td><td>{s.personas} personas</td><td>${s.precioHora}</td><td>{hoyTxt(s.id)}</td><td><button className="enlace" onClick={() => setBloq(s.id)}>Bloquear</button></td><td><button className="enlace" onClick={() => setToast('Demostración: aquí se editarían precio, fotos y datos.')}>Editar</button></td></tr>)}</tbody></table></div>)}
    {bloq && <Bloquear onCerrar={() => setBloq(null)} dia={f} pre={[bloq]} />}{toast && <Toast msg={toast} onFin={() => setToast('')} />}</>)
}

const PERMISOS: [string, boolean, boolean][] = [['Ver calendario y reservas', true, true], ['Marcar llegada y pago', true, true], ['Crear, mover y cancelar reservas', true, true], ['Bloquear y desbloquear salas', true, true], ['Cambiar precios, fotos y datos de salas', false, true], ['Agregar personas y cambiar roles', false, true]]
export function Equipo() {
  const [toast, setToast] = useState('')
  return (<><div className="panel-top"><h1 className="titulo-40">Equipo</h1><button className="btn chico" onClick={() => setToast('Demostración: aquí se agregaría una persona.')}>Agregar persona</button></div>
    <div className="equipo-grid">
      <section><h2 className="h-m">Personas</h2><table className="tabla"><thead><tr><th>Nombre</th><th>Rol</th><th /></tr></thead><tbody>{[['Ana Rey', 'Admin'], ['Leo Cruz', 'Host'], ['Nora Gil', 'Host']].map(([n, r]) => <tr key={n}><td>{n}</td><td>{r}</td><td><button className="enlace" onClick={() => setToast('Demostración: aquí se editaría la persona.')}>Editar</button></td></tr>)}</tbody></table></section>
      <section><h2 className="h-m">Qué puede hacer cada rol <span className="etiqueta ambar-b">Por confirmar</span></h2><table className="tabla"><thead><tr><th /><th className="c">Host</th><th className="c">Admin</th></tr></thead><tbody>{PERMISOS.map(([t, h, a]) => <tr key={t}><td>{t}</td><td className="c">{h ? <Check size={20} aria-label="Sí" /> : 'No'}</td><td className="c">{a ? <Check size={20} aria-label="Sí" /> : 'No'}</td></tr>)}</tbody></table></section>
    </div>{toast && <Toast msg={toast} onFin={() => setToast('')} />}</>)
}
export const Mas = () => (<><div className="panel-top"><h1 className="titulo-40">Más</h1></div><p className="suave">El catálogo de café y el registro de cambios se rediseñan aparte. Todavía no hay pantallas de diseño para ellos.</p></>)

export function HostHoy() {
  const { reservas, bloqueos } = useApp(), nav = useNavigate(), est = useEstado(), f = iso(hoy()), cargando = useCarga(600)
  const [ver, setVer] = useState<Reserva | null>(null), { marcar } = useApp()
  const todas = [...reservasDelDia(f), ...reservas.filter(r => r.fecha === f)].sort((a, b) => a.desde - b.desde)
  const vivas = todas.filter(r => est(r) !== 'terminó'), primero = vivas.find(r => est(r) === 'por cobrar')?.id
  const ahora = minutosAhora(), items = itemsDelDia(f, reservas, bloqueos)
  const sit = (id: string) => { const it = items.find(i => i.sala === id && i.desde <= ahora && i.fin > ahora); const sig = items.filter(i => i.sala === id && i.desde > ahora).sort((a, b) => a.desde - b.desde)[0]
    return it ? (it.bloqueo ? ['Bloqueada', it.fin >= 19 * 60 ? 'todo el día' : `hasta las ${hora(it.fin, false)}`] : ['Ocupada', `hasta la${hora(it.fin, false).startsWith('1:') ? '' : 's'} ${hora(it.fin, false)}`]) : ['Libre', sig ? `hasta las ${hora(sig.desde, false)}` : 'resto del día'] }
  return (<>
    <div className="panel-top"><h1 className="titulo-40 host-tit">Hoy, {largo(hoy()).toLowerCase()}</h1><div className="panel-acc panel-acc-m"><button className="btn sec chico" onClick={() => nav('/host/bloqueos')}>Bloquear salas</button><button className="btn chico" onClick={() => nav('/')}>Nueva reserva</button></div></div>
    <div className="host-grid">
      {cargando ? <Cargando>{[0, 1, 2, 3, 4].map(i => <Sk key={i} h={64} style={{ marginBottom: 10 }} />)}</Cargando> : (<>
        <ul className="host-m show-m">{vivas.length === 0 && <li><p className="suave">No quedan reservas por atender hoy.</p></li>}{vivas.map(r => { const s = SALAS.find(x => x.id === r.sala)!, e = est(r); return <li key={r.id}><button className="host-m-fila" onClick={() => setVer(r)}><span className="mono hora-t2">{hora(r.desde, false)}</span><div><b>{r.nombre}</b><p className="suave">{s.nombre}, hasta {hora(r.desde + r.horas * 60, false)}</p></div>{e === 'por cobrar' ? <span>${s.precioHora * r.horas}</span> : <Etiqueta e={e} />}</button>
          {e === 'por cobrar' && <button className={`btn grande-btn ${r.id === primero ? '' : 'sec'}`} onClick={() => marcar(r.id, 'en la sala')}>Llegó y pagó</button>}</li> })}</ul>
        <div className="tabla-w hide-m"><table className="tabla"><thead><tr><th>Hora</th><th>A nombre de</th><th>Sala</th><th>Total</th><th /></tr></thead><tbody>{todas.map(r => { const s = SALAS.find(x => x.id === r.sala)!, e = est(r); return <tr key={r.id} className="clic" onClick={() => setVer(r)}><td className="mono hora-t2">{hora(r.desde, false)}</td><td>{r.nombre}<br /><small className="suave">{r.personas} personas</small></td><td>{s.nombre}<br /><small className="suave">Hasta {hora(r.desde + r.horas * 60, false)}</small></td><td>${s.precioHora * r.horas}</td>
          <td onClick={ev => ev.stopPropagation()}>{e === 'por cobrar' ? <button className="btn sec chico" onClick={() => marcar(r.id, 'en la sala')}>Llegó y pagó</button> : <Etiqueta e={e} />}</td></tr> })}</tbody></table></div></>)}
      <aside className="resumen"><p className="resumen-timer" style={{ justifyContent: 'space-between' }}><span>Salas ahora</span><b className="mono ambar">{hora(ahora, false)}</b></p>
        {SALAS.map(s => { const [a, b] = sit(s.id); return <div className="ahora-fila" key={s.id}><span className="mono sala-t">{s.nombre.split(' ')[0].toUpperCase()}</span><span style={{ textAlign: 'right' }}><b className={a === 'Libre' ? 'ambar' : ''}>{a}</b><br /><small className="muted">{b}</small></span></div> })}</aside>
    </div>{ver && <ReservaDrawer r={ver} onCerrar={() => setVer(null)} />}</>)
}
