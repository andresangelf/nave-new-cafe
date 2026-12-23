import { useEffect, useMemo, useState } from 'react'
import { Check, X } from 'lucide-react'
import { SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { ocupada, reservasDelDia, salasLibres, type Reserva } from '../lib/demo'
import { APERTURA, cierre, corto, fromIso, hora, hoy, iso, minutosAhora, proximosDias } from '../lib/fechas'
import { base, descuentoEsi, money } from '../lib/precios'
import { itemsDelDia } from './Panel'

export const tel = (r: Reserva) => `0000 ${String(Math.abs([...r.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % 9000 + 1000)}`
/** Reservas de ejemplo con descuento de ESI: una de cada tres. Las nuevas traen su propia marca. */
export const esEsi = (r: Reserva) => r.esi ?? (Number(tel(r).slice(-1)) % 3 === 0)
export function useEstado() {
  const { estados } = useApp(), ahora = minutosAhora(), f = iso(hoy())
  return (r: Reserva) => estados[r.id] ?? (r.fecha < f ? 'terminó' : r.fecha > f ? 'por cobrar' : r.desde + r.horas * 60 <= ahora ? 'terminó' : r.desde <= ahora ? 'en la sala' : 'por cobrar')
}
export const Etiqueta = ({ e }: { e: string }) => e === 'terminó' ? <span className="etiqueta suave">Terminó</span> : e === 'no vino' ? <span className="etiqueta suave">No vino</span> : e === 'en la sala' ? <span className="etiqueta osc">En la sala</span> : <span className="etiqueta borde">Por cobrar</span>
export function Toast({ msg, onFin }: { msg: string; onFin: () => void }) { useEffect(() => { const t = setTimeout(onFin, 2800); return () => clearTimeout(t) }, [onFin]); return <div className="toast" role="status">{msg}</div> }
const dur = (m: number) => { const h = Math.floor(m / 60), mm = m % 60; return h ? (mm ? `${h} h ${mm} min` : `${h} h`) : `${mm} min` }
export const finDe = (r: Reserva, extras: Record<string, number>) => r.desde + (r.horas + (extras[r.id] ?? 0)) * 60

const Cabecera = ({ titulo, onCerrar }: { titulo: string; onCerrar: () => void }) => <div className="drawer-top"><h2>{titulo}</h2><button className="icono" onClick={onCerrar} aria-label="Cerrar"><X size={24} /></button></div>
const Panel = ({ nombre, onCerrar, children }: { nombre: string; onCerrar: () => void; children: React.ReactNode }) => (
  <div className="drawer-fondo" onClick={onCerrar}><aside className="drawer" role="dialog" aria-modal="true" aria-label={nombre} onClick={ev => ev.stopPropagation()}>{children}</aside></div>)

/** Reserva: por llegar (Host 5), en curso (Host 2), extender (Host 6) y liberar (Host 3). */
export function ReservaDrawer({ r, onCerrar }: { r: Reserva; onCerrar: () => void }) {
  const { marcar, extras, extender, reservas, bloqueos } = useApp(), est = useEstado(), s = SALAS.find(x => x.id === r.sala)!
  const [vista, setVista] = useState<'det' | 'ext'>('det'), [conf, setConf] = useState(false), [toast, setToast] = useState(''), [carne, setCarne] = useState(false), [mas, setMas] = useState(1)
  const e = est(r), ahora = minutosAhora(), fin = finDe(r, extras), esi = esEsi(r)
  const horas = r.horas + (extras[r.id] ?? 0), bruto = base(s, horas), dto = esi ? descuentoEsi(bruto) : 0, cobro = bruto - (esi && carne ? dto : 0)
  const otras = useMemo(() => reservas.filter(x => x.id !== r.id), [reservas, r.id])
  const libreMas = (n: number) => !ocupada(s, r.fecha, fin, n, bloqueos, otras)
  const entra = useMemo(() => itemsDelDia(r.fecha, reservas, bloqueos).filter(i => i.sala === r.sala && i.desde >= fin && i.key !== r.id).sort((a, b) => a.desde - b.desde)[0], [r, reservas, bloqueos, fin])
  const pct = Math.max(0, Math.min(100, ((ahora - r.desde) / (fin - r.desde)) * 100)), queda = Math.max(0, fin - ahora)
  const pagado = s.precioHora * r.horas - (esi ? descuentoEsi(s.precioHora * r.horas) : 0)
  const tarjeta = (linea: string) => (
    <div className="resumen-bloq cal-fondo"><p className="mono sala-t ambar grande">{s.nombre.split(' ')[0].toUpperCase()}</p><p>{r.fecha === iso(hoy()) ? 'Hoy' : corto(fromIso(r.fecha))} de {hora(r.desde)} a {hora(fin)}</p><p className="muted">{r.personas} personas · {tel(r)}</p>
      {e === 'en la sala' && <div className="barra-prog" role="progressbar" aria-valuenow={Math.round(pct)}><i style={{ width: `${pct}%` }} /></div>}<p>{linea}</p></div>)

  if (vista === 'ext') {
    const n = mas, cobrar = s.precioHora * n
    return (<><Panel nombre={r.nombre} onCerrar={onCerrar}>
      <Cabecera titulo={r.nombre} onCerrar={onCerrar} />{tarjeta(`Quedan ${dur(queda)}`)}
      <p className="h-s">¿Cuánto más se queda?</p>
      <div className="tres" role="radiogroup">{[1, 2, 3].map(h => <button key={h} role="radio" aria-checked={mas === h} disabled={!libreMas(h)} className={`opcion ${mas === h ? 'elegida' : ''}`} onClick={() => setMas(h)}>{h === 1 ? '1 hora' : `${h} horas`}</button>)}</div>
      <dl className="filas"><div><dt>{s.nombre} queda hasta</dt><dd>{hora(fin + n * 60)}</dd></div><div><dt>Ya pagó</dt><dd>{money(pagado)}</dd></div><div><dt>Falta cobrar</dt><dd>{money(cobrar)}</dd></div></dl>
      <button className="btn grande-btn" style={{ marginBottom: 12 }} disabled={!libreMas(n)} onClick={() => { extender(r.id, n); setToast(`${s.nombre} queda hasta las ${hora(fin + n * 60)}. Demostración: no se cobró nada.`); setVista('det') }}>Cobré {money(cobrar)}, extender</button>
      <button className="btn sec grande-btn" onClick={() => setVista('det')}>Volver</button>
    </Panel>{toast && <Toast msg={toast} onFin={() => setToast('')} />}</>)
  }

  return (<>
    <Panel nombre={r.nombre} onCerrar={onCerrar}>
      <Cabecera titulo={r.nombre} onCerrar={onCerrar} />
      {e === 'por cobrar' ? (<>
        {tarjeta(r.fecha > iso(hoy()) ? `Entra a las ${hora(r.desde, false)}` : ahora < r.desde ? `Entra en ${dur(r.desde - ahora)}` : `Debía entrar hace ${dur(ahora - r.desde)}`)}
        <dl className="filas"><div><dt>{horas === 1 ? '1 hora' : `${horas} horas`}</dt><dd>{money(bruto)}</dd></div>{esi && <div><dt>Descuento de ESI</dt><dd>−{money(dto)}</dd></div>}<div><dt>Total</dt><dd>{money(bruto - dto)}</dd></div></dl>
        {esi && <><label className={`check-caja ${carne ? 'on' : ''}`}><input type="checkbox" checked={carne} onChange={ev => setCarne(ev.target.checked)} /><Check />Vi el carné de ESI</label><p className="suave chico-t">Sin carné, cobra {money(bruto)}.</p></>}
        <button className="btn grande-btn" style={{ marginBottom: 12 }} onClick={() => { marcar(r.id, 'en la sala'); onCerrar() }}>Llegó y pagó {money(cobro)}</button>
        <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: aquí se elegiría otra hora o sala.')}>Mover a otra hora o sala</button>
        <button className="btn sec grande-btn" onClick={() => { marcar(r.id, 'no vino'); onCerrar() }}>No vino</button>
      </>) : (<>
        {tarjeta(e === 'en la sala' ? `Queda ${dur(queda)}` : 'Terminó')}
        <dl className="filas"><div><dt>Llegó</dt><dd>{hora(r.desde - 5)}</dd></div><div><dt>Pagó</dt><dd>{money(pagado)}</dd></div>
          {e === 'en la sala' && <div><dt>Extender</dt><dd>{libreMas(1) ? <button className="enlace" onClick={() => setVista('ext')}>Sumar horas</button> : entra ? `No se puede, a la${hora(entra.desde, false).startsWith('1:') ? '' : 's'} ${hora(entra.desde, false)} entra ${entra.titulo}` : 'No se puede, la sala cierra'}</dd></div>}</dl>
        <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: no se envía ningún mensaje.')}>Escribir por WhatsApp</button>
        <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: aquí se elegiría otra hora o sala.')}>Mover a otra hora o sala</button>
        <button className="btn sec grande-btn" onClick={() => setConf(true)}>Liberar la sala ahora</button>
      </>)}
    </Panel>
    {conf && <div className="drawer-fondo centro-modal" style={{ zIndex: 45 }} onClick={() => setConf(false)}><div className="modal grande-modal" role="alertdialog" aria-modal="true" onClick={ev => ev.stopPropagation()}>
      <h2>¿Liberar {s.nombre} ahora?</h2><p className="suave">{r.nombre} la tiene hasta {hora(fin, false)}. Si ya salió, la sala queda libre desde las {hora(minutosAhora(), false)}.</p>
      <div className="acciones"><button className="btn" onClick={() => { marcar(r.id, 'terminó'); setConf(false); onCerrar() }}>Liberar {s.nombre}</button><button className="btn sec" onClick={() => setConf(false)}>Volver</button></div></div></div>}
    {toast && <Toast msg={toast} onFin={() => setToast('')} />}
  </>)
}

/** Nueva reserva de alguien que llamó, escribió o llegó en persona (Host 4). Solo muestra salas libres. */
export function NuevaReserva({ onCerrar }: { onCerrar: () => void }) {
  const { reservas, bloqueos, agregarReserva } = useApp()
  const dias = useMemo(() => proximosDias(14), []), proxima = Math.min(Math.ceil((minutosAhora() + 1) / 30) * 30, 17 * 60)
  const [nombre, setNombre] = useState(''), [wa, setWa] = useState(''), [origen, setOrigen] = useState('En persona'), [fecha, setFecha] = useState(iso(hoy()))
  const [personas, setPersonas] = useState(4), [desde, setDesde] = useState(Math.max(proxima, APERTURA)), [hasta, setHasta] = useState(Math.max(proxima, APERTURA) + 120), [elegida, setElegida] = useState(''), [err, setErr] = useState(''), [toast, setToast] = useState('')
  const f = fromIso(fecha), slots: number[] = []; for (let m = APERTURA; m <= cierre(f); m += 30) slots.push(m)
  const horas = (hasta - desde) / 60
  const libres = useMemo(() => horas > 0 ? salasLibres({ personas, fecha, desde, horas }, bloqueos, reservas) : [], [personas, fecha, desde, horas, bloqueos, reservas])
  const sala = libres.find(x => x.id === elegida) ?? libres[0]
  const reservar = () => {
    if (nombre.trim().length < 2) return setErr('Escribe el nombre.')
    if (!sala) return setErr('No hay salas libres a esa hora.')
    agregarReserva({ id: crypto.randomUUID(), sala: sala.id, fecha, desde, horas, nombre: nombre.trim(), personas, estado: 'pendiente', origen })
    setToast(`${sala.nombre} reservada para ${nombre.trim()}. Demostración: no se envió ningún mensaje.`); setTimeout(onCerrar, 1200)
  }
  return (<>
    <Panel nombre="Nueva reserva" onCerrar={onCerrar}>
      <Cabecera titulo="Nueva reserva" onCerrar={onCerrar} />
      <div className="dos"><label className="campo"><span>Nombre</span><input value={nombre} onChange={e => setNombre(e.target.value)} /></label><label className="campo"><span>WhatsApp</span><input inputMode="tel" value={wa} onChange={e => setWa(e.target.value)} /></label></div>
      <p className="h-s">¿Por dónde llegó?</p>
      <div className="tres" role="radiogroup">{['Llamada', 'WhatsApp', 'En persona'].map(o => <button key={o} role="radio" aria-checked={origen === o} className={`opcion ${origen === o ? 'elegida' : ''}`} onClick={() => setOrigen(o)}>{o}</button>)}</div>
      <div className="dos"><label className="campo"><span>Día</span><select value={fecha} onChange={e => setFecha(e.target.value)}>{dias.map(d => <option key={iso(d)} value={iso(d)}>{iso(d) === iso(hoy()) ? 'Hoy, ' : ''}{corto(d).toLowerCase()}</option>)}</select></label>
        <label className="campo"><span>Personas</span><select value={personas} onChange={e => setPersonas(+e.target.value)}>{[1, 2, 3, 4, 5, 6, 8, 10, 12, 20, 40, 70].map(n => <option key={n} value={n}>{n}</option>)}</select></label></div>
      <div className="dos"><label className="campo"><span>Desde</span><select value={desde} onChange={e => { const d = +e.target.value; setDesde(d); if (hasta <= d) setHasta(d + 60) }}>{slots.slice(0, -1).map(m => <option key={m} value={m}>{hora(m)}</option>)}</select></label>
        <label className="campo"><span>Hasta</span><select value={hasta} onChange={e => setHasta(+e.target.value)}>{slots.filter(m => m > desde).map(m => <option key={m} value={m}>{hora(m)}</option>)}</select></label></div>
      <p className="h-s">Salas libres a esa hora</p>
      {libres.length === 0 ? <p className="suave">No hay salas libres a esa hora. Prueba con otra hora o más personas.</p> : <div className="dos radios-salas" role="radiogroup">{libres.map(x => <label key={x.id} className={`radio ${sala?.id === x.id ? 'on' : ''}`}><input type="radio" name="sala-n" checked={sala?.id === x.id} onChange={() => setElegida(x.id)} />{x.nombre}, ${x.precioHora * horas}</label>)}</div>}
      {sala && <div className="resumen-bloq cal-fondo"><p className="mono sala-t ambar grande">{sala.nombre.toUpperCase()}</p><p>{iso(hoy()) === fecha ? 'Hoy' : corto(f)} de {hora(desde)} a {hora(hasta)}, {personas} personas</p><p className="muted">${sala.precioHora * horas}, se pagan antes de entrar</p></div>}
      {err && <p className="campo-err" role="alert">{err}</p>}
      <button className="btn grande-btn" disabled={!sala} onClick={reservar}>Reservar {sala?.nombre ?? ''}</button>
    </Panel>
    {toast && <Toast msg={toast} onFin={() => setToast('')} />}
  </>)
}
void reservasDelDia

/** Casos que el agente le pasó al equipo (Admin 11 y 12). El que más espera va primero. */
export function Casos({ quien }: { quien: string }) {
  const { casos, actualizarCaso } = useApp()
  const [tab, setTab] = useState<'sin atender' | 'en curso' | 'resuelto'>('sin atender'), [abierto, setAbierto] = useState<string | null>(null), [toast, setToast] = useState('')
  const n = (e: string) => casos.filter(c => c.estado === e).length
  const lista = casos.filter(c => c.estado === tab).sort((a, b) => b.espera - a.espera), caso = casos.find(c => c.id === abierto)
  const tomar = (id: string) => { actualizarCaso(id, { estado: 'en curso', tiene: quien }); setToast('Lo tomaste. Demostración: no se abrió ningún chat.') }
  const tabs: [typeof tab, string][] = [['sin atender', `Sin atender, ${n('sin atender')}`], ['en curso', `En curso, ${n('en curso')}`], ['resuelto', 'Resueltos']]
  return (<>
    <div className="panel-top"><h1 className="titulo-40">Casos</h1></div>
    <p className="suave" style={{ marginBottom: 24 }}>Conversaciones que el agente le pasó al equipo. La que más lleva esperando va primero.</p>
    <div className="tres filtros-casos" role="tablist">{tabs.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={`opcion ${tab === k ? 'elegida' : ''}`} onClick={() => setTab(k)}>{t}</button>)}</div>
    {lista.length === 0 ? <p className="suave">No hay casos aquí.</p> : <>
      <div className="tabla-w hide-m"><table className="tabla casos-t"><thead><tr><th>Espera</th><th>Cliente</th><th>Qué necesita</th><th>Lo tiene</th><th /></tr></thead><tbody>{lista.map((c, i) => (
        <tr key={c.id} className="clic" onClick={() => setAbierto(c.id)}>
          <td className="mono hora-t2">{c.espera} min{tab === 'sin atender' && c.espera >= 60 && <i className="punto" aria-label="Espera mucho" />}</td>
          <td>{c.cliente}<br /><small className="suave">{c.canal}</small></td><td>{c.resumen}</td><td className="suave">{c.tiene ?? 'Nadie'}</td>
          <td onClick={ev => ev.stopPropagation()}>{tab === 'sin atender' && <button className={`btn chico ${i === 0 ? '' : 'sec'}`} onClick={() => tomar(c.id)}>Tomar</button>}</td></tr>))}</tbody></table></div>
      <ul className="casos-m show-m">{lista.map((c, i) => <li key={c.id}>
        <button className="caso-m-cab" onClick={() => setAbierto(c.id)}><span><b>{c.cliente}</b><small className="suave">{c.canal}</small></span><span className="mono hora-t2">{tab === 'sin atender' && c.espera >= 60 && <i className="punto" aria-label="Espera mucho" />}{c.espera} min</span></button>
        <p className="suave">{c.resumen}</p>
        {tab === 'sin atender' && <button className={`btn grande-btn ${i === 0 ? '' : 'sec'}`} onClick={() => tomar(c.id)}>Tomar</button>}</li>)}</ul></>}
    {caso && <Panel nombre={caso.cliente} onCerrar={() => setAbierto(null)}>
      <Cabecera titulo={caso.cliente} onCerrar={() => setAbierto(null)} />
      <div className="resumen-bloq cal-fondo"><p className="mono sala-t ambar grande">{caso.canal.toUpperCase()}</p><p>Espera hace {caso.espera} min</p><p className="muted">{caso.cita}</p></div>
      <p className="h-s">Qué pasó</p><p className="suave" style={{ marginBottom: 20 }}>{caso.que}</p>
      <dl className="filas">{caso.reserva && <><div><dt>Reserva</dt><dd>{caso.reserva.texto}</dd></div><div><dt>Hora</dt><dd>{caso.reserva.hora}</dd></div></>}<div><dt>WhatsApp</dt><dd>{caso.telefono}</dd></div><div><dt>Lo tiene</dt><dd>{caso.tiene ?? 'Nadie'}</dd></div></dl>
      {caso.estado !== 'resuelto' && <>
        <button className="btn grande-btn" style={{ marginBottom: 12 }} onClick={() => { actualizarCaso(caso.id, { estado: 'en curso', tiene: caso.tiene ?? quien }); setToast(`Demostración: no se abre ${caso.canal} ni se envía ningún mensaje.`) }}>Tomar y responder en {caso.canal}</button>
        {caso.reserva && <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: aquí se movería la reserva.')}>Mover la reserva</button>}
        <button className="btn sec grande-btn" onClick={() => { actualizarCaso(caso.id, { estado: 'resuelto' }); setAbierto(null) }}>Marcar resuelto</button></>}
    </Panel>}
    {toast && <Toast msg={toast} onFin={() => setToast('')} />}
  </>)
}

/** Datos del café en un solo lugar (Admin 10). Demostración: todavía no los leen el sitio ni el agente. */
export function CafeAdmin() {
  const [toast, setToast] = useState('')
  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], cerrados = [['24 DIC'], ['25 DIC'], ['31 DIC'], ['1 ENE']]
  const ed = (t: string) => <button className="enlace" onClick={() => setToast('Demostración: aquí se editaría. Por ahora el sitio no lee estos datos.')}>{t}</button>
  const Fila = ({ a, b, c }: { a: string; b: React.ReactNode; c?: React.ReactNode }) => <div className="cafe-fila"><span className="suave">{a}</span><span>{b}</span>{c && <span className="suave">{c}</span>}</div>
  return (<>
    <div className="panel-top"><h1 className="titulo-40">Café</h1></div>
    <p className="suave" style={{ marginBottom: 32 }}>El sitio y el agente de mensajes leen estos datos. Lo que cambies aquí cambia en los dos.</p>
    <div className="cafe-grid">
      <section><div className="cafe-cab"><h2>Horario</h2>{ed('Editar')}</div>{dias.map(d => <Fila key={d} a={d} b="7:00 a. m. a 7:00 p. m." />)}<Fila a="Domingo" b="7:00 a. m. a 6:00 p. m." /></section>
      <section><div className="cafe-cab"><h2>Días cerrados</h2>{ed('Agregar día')}</div>{cerrados.map(([d]) => <div className="cafe-fila cerrado" key={d}><b className="mono">{d}</b><span>Todo el día</span><span className="suave">Cada año</span></div>)}</section>
      <section><div className="cafe-cab"><h2>Dónde y cómo escribir</h2>{ed('Editar')}</div><Fila a="Dirección" b="#242, Pasaje Los Pinos, Colonia Escalón" /><Fila a="Parqueo" b="Interno" /><Fila a="Teléfono y WhatsApp" b="2501 5032" /><Fila a="Instagram" b="@nave.cafesv" /></section>
      <section><div className="cafe-cab"><h2>Reglas de reserva</h2>{ed('Editar')}</div><Fila a="Pago" b="En persona, antes de entrar" /><Fila a="Cancelar" b="Sin costo" /><Fila a="Descuento de ESI" b="10% en salas, con carné" /></section>
    </div>
    {toast && <Toast msg={toast} onFin={() => setToast('')} />}
  </>)
}
