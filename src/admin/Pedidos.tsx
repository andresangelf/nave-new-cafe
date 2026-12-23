import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { SECCIONES, usd } from '../data/cafe'
import { totalEq, usePedido, type PedidoEq } from '../lib/pedido'
import { hora, minutosAhora } from '../lib/fechas'

/** Pedidos de Café para el equipo (Figma 1261 a 1262). Demostración: nada se envía de verdad. */
const BTN = { recibido: 'Empezar', preparando: 'Está listo', listo: '' } as const
const enMin = (m: number) => (m <= 0 ? 'Ya es la hora' : `En ${m} min`)

function Toast({ msg, onFin }: { msg: string; onFin: () => void }) { useEffect(() => { const t = setTimeout(onFin, 2800); return () => clearTimeout(t) }, [onFin]); return <div className="toast" role="status">{msg}</div> }
const Panel = ({ n, onCerrar, children }: { n: string; onCerrar: () => void; children: React.ReactNode }) => <div className="drawer-fondo" onClick={onCerrar}><aside className="drawer" role="dialog" aria-modal="true" aria-label={n} onClick={e => e.stopPropagation()}>{children}</aside></div>
const Cab = ({ t, onCerrar }: { t: string; onCerrar: () => void }) => <div className="drawer-top"><h2>{t}</h2><button className="icono" onClick={onCerrar} aria-label="Cerrar"><X size={24} /></button></div>

export function Pedidos() {
  const { pedidos, avanzar, cancelarEq, agotados, setAgotados } = usePedido()
  const [tab, setTab] = useState<'recibido' | 'preparando' | 'listo'>('recibido'), [ver, setVer] = useState<string | null>(null), [ago, setAgo] = useState(false), [toast, setToast] = useState('')
  const ahora = minutosAhora(), vivos = pedidos.filter(p => p.estado !== 'entregado' && p.estado !== 'cancelado').sort((a, b) => a.para - b.para)
  const urgente = vivos.find(p => p.estado !== 'listo')?.id
  const col = (e: PedidoEq['estado']) => vivos.filter(p => p.estado === e)
  const defs: [typeof tab, string, string][] = [['recibido', 'Recibidos', 'Recibidos'], ['preparando', 'En preparación', 'En curso'], ['listo', 'Listos', 'Listos']]
  const accion = (p: PedidoEq) => {
    if (p.estado === 'listo') return <button className="btn sec chico" onClick={() => { avanzar(p.id); setToast('Entregado. Demostración: no se cobró nada.') }}>Entregado y pagó {usd(totalEq(p))}</button>
    return <button className={`btn chico ${p.id === urgente ? '' : 'sec'}`} onClick={() => { avanzar(p.id); if (p.estado === 'preparando') setToast('Marcado como listo. El sistema no avisa al cliente: escríbele tú por WhatsApp.') }}>{BTN[p.estado as 'recibido' | 'preparando']}</button>
  }
  const tarjeta = (p: PedidoEq) => (
    <li key={p.id} className="ped-card">
      <div className="ped-top"><b className="mono ped-hora">{hora(p.para, false)}</b><span className="suave">{p.estado === 'listo' ? `Listo a las ${hora(p.avisado ?? ahora, false)}` : enMin(p.para - ahora)}</span></div>
      <div className="ped-nom"><span>{p.cliente}</span><b>{usd(totalEq(p))}</b></div><p className="suave">{p.donde}</p>
      <ul className="ped-items">{p.items.map((i, k) => <li key={k}>{i.txt}</li>)}{p.nota && <li className="suave">Nota: {p.nota.charAt(0).toLowerCase() + p.nota.slice(1)}</li>}</ul>
      <div className="ped-acc">{accion(p)}<button className="enlace" onClick={() => setVer(p.id)}>Ver detalle</button></div>
    </li>)
  const abierto = pedidos.find(p => p.id === ver)
  return (<>
    <div className="panel-top"><h1 className="titulo-40">Pedidos</h1><button className="btn sec chico hide-m" onClick={() => setAgo(true)}>Marcar agotado</button></div>
    <p className="suave" style={{ marginBottom: 24 }}>Primero el que hay que entregar antes. Son las {hora(ahora, false)}.</p>
    <div className="tres filtros-casos ped-tabs" role="tablist">{defs.map(([k, , c]) => <button key={k} role="tab" aria-selected={tab === k} className={`opcion ${tab === k ? 'elegida' : ''}`} onClick={() => setTab(k)}>{c}, {col(k).length}</button>)}</div>
    <div className="ped-cols">{defs.map(([k, t]) => <section key={k} className={tab === k ? 'on' : ''}><h2>{t} <span className="suave">{col(k).length}</span></h2>
      {col(k).length === 0 ? <p className="suave">No hay pedidos aquí.</p> : <ul>{col(k).map(tarjeta)}</ul>}</section>)}</div>
    <button className="btn sec grande-btn show-m" style={{ marginTop: 24 }} onClick={() => setAgo(true)}>Marcar agotado</button>
    {abierto && <Panel n={abierto.cliente} onCerrar={() => setVer(null)}>
      <Cab t={abierto.cliente} onCerrar={() => setVer(null)} />
      <div className="resumen-bloq cal-fondo"><p className="mono sala-t ambar grande">{abierto.sala ? abierto.donde.split(', ')[1].toUpperCase() : 'BARRA'}</p><p>Para las {hora(abierto.para, false)}, {enMin(abierto.para - ahora).toLowerCase()}</p><p className="muted">Pidió a las {hora(abierto.pidio, false)} · {abierto.tel}</p></div>
      <dl className="filas">{abierto.items.map((i, k) => <div key={k}><dt>{i.txt}</dt><dd>{usd(i.precio)}</dd></div>)}<div><dt>{abierto.sala ? 'Total, se cobra con la sala' : 'Total, se cobra en la barra'}</dt><dd>{usd(totalEq(abierto))}</dd></div></dl>
      {abierto.nota && <><p className="h-s">Nota</p><p className="suave">{abierto.nota.replace(/^./, c => c.toUpperCase())}.</p></>}
      {abierto.estado !== 'entregado' && abierto.estado !== 'cancelado' && <>
        <button className="btn grande-btn" style={{ marginBottom: 12 }} onClick={() => { avanzar(abierto.id); setVer(null) }}>{abierto.estado === 'listo' ? `Entregado y pagó ${usd(totalEq(abierto))}` : BTN[abierto.estado as 'recibido' | 'preparando']}</button>
        <button className="btn sec grande-btn" style={{ marginBottom: 12 }} onClick={() => setToast('Demostración: aquí se abriría tu WhatsApp. El sistema no envía nada solo.')}>Escribir por WhatsApp</button>
        <button className="btn sec grande-btn" onClick={() => { cancelarEq(abierto.id); setVer(null); setToast('Pedido cancelado. Demostración: no se avisó a nadie.') }}>Cancelar el pedido</button></>}
    </Panel>}
    {ago && <Agotado actuales={agotados} onGuardar={a => { setAgotados(a); setAgo(false); setToast('Guardado. Lo marcado sale en gris en el menú.') }} onCerrar={() => setAgo(false)} />}
    {toast && <Toast msg={toast} onFin={() => setToast('')} />}
  </>)
}

function Agotado({ actuales, onGuardar, onCerrar }: { actuales: string[]; onGuardar: (a: string[]) => void; onCerrar: () => void }) {
  const grupos: [string, string[]][] = [['Bebidas', ['esp', 'fil', 'ccf', 'scf', 'fri']], ['Panadería', ['snk', 'pan']], ['Postres', ['pos']]]
  const [g, setG] = useState(0), [sel, setSel] = useState<string[]>(actuales)
  const items = SECCIONES.filter(s => grupos[g][1].includes(s.id)).flatMap(s => s.items)
  return (
    <Panel n="Marcar agotado" onCerrar={onCerrar}>
      <Cab t="Marcar agotado" onCerrar={onCerrar} />
      <p className="suave" style={{ marginBottom: 20 }}>Lo que marques sale en gris en el menú y nadie lo puede pedir, hasta que lo desmarques.</p>
      <div className="tres" role="tablist">{grupos.map(([t], i) => <button key={t} role="tab" aria-selected={g === i} className={`opcion ${g === i ? 'elegida' : ''}`} onClick={() => setG(i)}>{t}</button>)}</div>
      <ul className="ped-ago">{items.map(i => <li key={i.id}><label className={`check-caja plano ${sel.includes(i.id) ? 'on' : ''}`}><input type="checkbox" checked={sel.includes(i.id)} onChange={e => setSel(s => e.target.checked ? [...s, i.id] : s.filter(x => x !== i.id))} /><Check />{i.nombre}</label></li>)}</ul>
      <button className="btn grande-btn" style={{ marginBottom: 12 }} onClick={() => onGuardar(sel)}>Guardar</button>
      <button className="btn sec grande-btn" onClick={onCerrar}>Volver</button>
    </Panel>)
}
