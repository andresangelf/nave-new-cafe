import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Minus, Plus, X } from 'lucide-react'
import { SECCIONES, usd, type Producto } from '../data/cafe'
import { EXTRA_JARABE, EXTRA_LECHE, EXTRA_SHOT, JARABES, LECHES, opcionesDe, porDefecto, precioUnit, seccionDe, usePedido, type Linea, type Opc } from '../lib/pedido'

const Panel = ({ nombre, onCerrar, children }: { nombre: string; onCerrar: () => void; children: React.ReactNode }) => {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  return <div className="drawer-fondo" onClick={onCerrar}><aside className="drawer cf-dr" role="dialog" aria-modal="true" aria-label={nombre} onClick={e => e.stopPropagation()}>{children}</aside></div>
}
const Cab = ({ t, onCerrar }: { t: string; onCerrar: () => void }) => <div className="drawer-top"><h2>{t}</h2><button className="icono" onClick={onCerrar} aria-label="Cerrar"><X size={24} /></button></div>
const mas = (x: number) => `+${usd(x)}`

/** Cantidad con círculo naranja: «−», número y «+» (Figma 1253:11100). */
export const Cantidad = ({ n, onMenos, onMas, nombre }: { n: number; onMenos: () => void; onMas: () => void; nombre: string }) => (
  <span className="cf-cant" role="group" aria-label={`${nombre}, ${n} en el pedido`}>
    <button className="cf-mas" onClick={onMenos} aria-label={`Quitar uno de ${nombre}`}><Minus size={18} /></button>
    <b className="cf-n mono" aria-live="polite">{n}</b>
    <button className="cf-mas" onClick={onMas} aria-label={`Agregar otro ${nombre}`}><Plus size={18} /></button></span>)

/** Elegir tamaño y extras (Figma 1253:11147). Con `editar`, cambia una línea que ya está en el pedido. */
export function Opciones({ p, editar, onCerrar }: { p: Producto; editar?: Linea; onCerrar: () => void }) {
  const { agregar, reemplazar } = usePedido(), x = opcionesDe(p), tam = seccionDe(p.id).tamanos!
  const [o, setO] = useState<Opc>(editar?.opc ?? porDefecto(p)), [cant, setCant] = useState(editar?.cant ?? 1)
  const unit = precioUnit(p, o), set = (c: Partial<Opc>) => setO(a => ({ ...a, ...c }))
  const fila = (nombre: string, extra: number, on: boolean, ch: () => void, name: string) => (
    <label key={nombre} className={`cf-op ${on ? 'on' : ''}`}><input type="radio" name={name} checked={on} onChange={ch} /><span>{nombre}</span>{extra > 0 && <small>{mas(extra)}</small>}</label>)
  return (
    <Panel nombre={p.nombre} onCerrar={onCerrar}>
      <Cab t={p.nombre} onCerrar={onCerrar} />
      <div className="cf-dr-cuerpo">
        <p className="h-s">Tamaño</p>
        <div className="dos" role="radiogroup">{tam.map((t, i) => <label key={t} className={`radio ${o.tam === i ? 'on' : ''}`}><input type="radio" name="tam" checked={o.tam === i} onChange={() => set({ tam: i })} />{t}, {usd(p.precios[i])}</label>)}</div>
        {x.leche && <><p className="h-s">Leche</p><div role="radiogroup">{LECHES.map(l => fila(l, l === 'Regular' ? 0 : EXTRA_LECHE, o.leche === l, () => set({ leche: l }), 'leche'))}</div></>}
        <p className="h-s">Jarabe de sabor</p>
        <div role="radiogroup">{!x.saborizada && fila('Sin jarabe', 0, o.jarabe === 'Sin jarabe', () => set({ jarabe: 'Sin jarabe' }), 'jarabe')}{JARABES.map(j => fila(j, x.saborizada ? 0 : EXTRA_JARABE, o.jarabe === j, () => set({ jarabe: j }), 'jarabe'))}</div>
        {x.saborizada && <p className="suave chico-t">El jarabe ya está incluido en el precio.</p>}
        {x.shot && <label className={`cf-op shot ${o.shot ? 'on' : ''}`}><input type="checkbox" checked={o.shot} onChange={e => set({ shot: e.target.checked })} /><span>Shot de espresso extra</span><small>{mas(EXTRA_SHOT)}</small></label>}
      </div>
      <div className="cf-dr-pie cf-dr-pie-fila">
        <Cantidad n={cant} nombre={p.nombre} onMenos={() => setCant(c => Math.max(1, c - 1))} onMas={() => setCant(c => c + 1)} />
        <button className="btn grande-btn" onClick={() => { editar ? reemplazar(editar.key, p, o, cant) : agregar(p, o, cant); onCerrar() }}>{editar ? 'Guardar' : 'Agregar'}, {usd(unit * cant)}</button>
      </div>
    </Panel>)
}

/** Tu pedido (Figma 1253:11474) y vacío (1253:11785). */
export function TuPedido({ onCerrar, onCambiar }: { onCerrar: () => void; onCambiar: (l: Linea) => void }) {
  const { lineas, total, sumar } = usePedido()
  const prod = (id: string) => SECCIONES.flatMap(s => s.items).find(i => i.id === id)!
  return (
    <Panel nombre="Tu pedido" onCerrar={onCerrar}>
      <Cab t="Tu pedido" onCerrar={onCerrar} />
      {lineas.length === 0 ? (<>
        <div className="cf-dr-cuerpo"><h3 className="cf-vacio">Todavía no hay nada</h3><p className="suave">Toca el + de un producto para agregarlo aquí.</p></div>
        <div className="cf-dr-pie"><button className="btn grande-btn" onClick={onCerrar}>Ver el menú</button></div></>) : (<>
        <ul className="cf-lineas">{lineas.map(l => (
          <li key={l.key}><div className="cf-l-top"><span>{l.nombre}</span><b className="mono">{usd(l.unit * l.cant)}</b></div>
            <small className="suave">{l.detalle || (l.cant > 1 ? `${usd(l.unit)} cada uno` : '')}</small>
            <div className="cf-l-pie">{l.opc ? <button className="enlace" onClick={() => onCambiar({ ...l, nombre: prod(l.id).nombre })}>Cambiar</button> : <span />}
              <Cantidad n={l.cant} nombre={l.nombre} onMenos={() => sumar(l.key, -1)} onMas={() => sumar(l.key, 1)} /></div></li>))}</ul>
        <button className="enlace cf-mas-algo" onClick={onCerrar}><Plus size={18} /> Agregar algo más</button>
        <div className="cf-dr-pie"><div className="cf-total"><span className="suave">Total, IVA incluido</span><b>{usd(total)}</b></div>
          <Link className="btn grande-btn" to="/cafe/pedido" onClick={onCerrar}>Continuar</Link></div></>)}
    </Panel>)
}
void Check
