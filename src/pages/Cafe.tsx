import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Encabezado, Pie } from '../components/Chrome'
import { DotGrid } from '../components/DotGrid'
import { PESTANAS, SECCIONES, usd, type Producto, type Seccion } from '../data/cafe'
import '../styles/cafe.css'

type Linea = { id: string; nombre: string; precio: number; cantidad: number }
const sec = (id: string) => SECCIONES.find(s => s.id === id)!

function Fila({ it, cant, onMas, onMenos, aviso }: { it: Producto; cant: number; onMas: () => void; onMenos: () => void; aviso: boolean }) {
  const doble = it.precios.length === 2
  return (
    <li className="cf-fila">
      <div className="cf-nom"><span>{it.nombre}</span>{it.nota && <small>{it.nota}</small>}</div>
      <div className={`cf-precios ${doble ? 'dos' : ''}`}>{it.precios.map((x, i) => <b key={i} className="mono">{it.extra ? '+' : ''}{usd(x)}</b>)}</div>
      {it.extra ? <span className="cf-mas vacio" /> : cant > 0
        ? <span className="cf-cant" role="group" aria-label={`${it.nombre}, ${cant} en el pedido`}>
          <button className="cf-mas" onClick={onMenos} aria-label={`Quitar uno de ${it.nombre}`}><Minus size={18} /></button>
          <b className="mono" aria-live="polite">{cant}</b>
          <button className="cf-mas" onClick={onMas} aria-label={`Agregar otro ${it.nombre}`}><Plus size={18} /></button></span>
        : <button className="cf-mas" onClick={onMas} aria-label={`Agregar ${it.nombre}`}><Plus size={22} /></button>}
      {aviso && <p className="cf-aviso" role="status">Elegir tamaño y extras todavía no está diseñado. Por ahora solo se agregan productos de un solo precio.</p>}
    </li>
  )
}

function Bloque({ s, lineas, tocar, aviso }: { s: Seccion; lineas: Linea[]; tocar: (it: Producto, d: 1 | -1) => void; aviso: string | null }) {
  return (
    <section id={`cf-${s.id}`} className={`cf-sec cf-${s.id}`} aria-labelledby={`t-${s.id}`}>
      <header className="cf-sec-cab"><span className="cf-cod mono">{s.codigo}</span><h3 id={`t-${s.id}`}>{s.titulo}</h3>
        {s.tamanos && <span className="cf-tam mono"><span>{s.tamanos[0]}</span><span>{s.tamanos[1]}</span></span>}</header>
      <ul>{s.items.map(it => <Fila key={it.id} it={it} cant={lineas.find(l => l.id === it.id)?.cantidad ?? 0} aviso={aviso === it.id}
        onMas={() => tocar(it, 1)} onMenos={() => tocar(it, -1)} />)}</ul>
    </section>
  )
}

export default function Cafe() {
  const [entrega, setEntrega] = useState<'llevar' | 'sala'>('llevar')
  const [lineas, setLineas] = useState<Linea[]>([])
  const [aviso, setAviso] = useState<string | null>(null)
  const [nota, setNota] = useState(false)
  const [activa, setActiva] = useState('esp')

  const tocar = (it: Producto, d: 1 | -1) => {
    if (it.precios.length > 1) { setAviso(it.id); return }
    setAviso(null)
    setLineas(ls => { const e = ls.find(l => l.id === it.id)
      if (!e) return d > 0 ? [...ls, { id: it.id, nombre: it.nombre, precio: it.precios[0], cantidad: 1 }] : ls
      const c = e.cantidad + d; return c <= 0 ? ls.filter(l => l !== e) : ls.map(l => l === e ? { ...l, cantidad: c } : l) })
  }
  const total = lineas.reduce((a, l) => a + l.precio * l.cantidad, 0), n = lineas.reduce((a, l) => a + l.cantidad, 0)
  const resumen = useMemo(() => { const nom = lineas.map(l => (l.cantidad > 1 ? `${l.cantidad} ` : '') + l.nombre.toLowerCase()); return nom.length < 2 ? nom.join('') : nom.slice(0, -1).join(', ') + ' y ' + nom[nom.length - 1] }, [lineas])

  useEffect(() => {
    const els = PESTANAS.map(p => document.getElementById(`cf-${p.seccion}`)!).filter(Boolean)
    const o = new IntersectionObserver(es => { const v = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActiva(v.target.id.replace('cf-', '')) }, { rootMargin: '-140px 0px -60% 0px' })
    els.forEach(e => o.observe(e)); return () => o.disconnect()
  }, [])
  useEffect(() => { if (!nota) return; const t = setTimeout(() => setNota(false), 5000); return () => clearTimeout(t) }, [nota])
  const ir = (id: string) => { setActiva(id); document.getElementById(`cf-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const bp = (id: string) => <Bloque s={sec(id)} lineas={lineas} tocar={tocar} aviso={aviso} />

  return (
    <>
      <Encabezado />
      <main className="fondo-claro cafe">
        <section className="hero cf-hero" data-trama>
          <div className="trama" aria-hidden><DotGrid /></div>
          <div className="contenedor hero-grid">
            <div className="hero-txt">
              <h1 className="titulo-88">Café de <span className="grad-texto">especialidad</span></h1>
              <p className="suave">Vení cuando quieras, sin reservar.<br />Si estás en una sala, te lo llevamos.</p>
              <div className="cf-entrega" role="radiogroup" aria-label="¿Cómo lo querés?">
                {([['llevar', 'Para llevar'], ['sala', 'A mi sala']] as const).map(([k, t]) => (
                  <button key={k} role="radio" aria-checked={entrega === k} className={`cf-radio ${entrega === k ? 'on' : ''}`} onClick={() => setEntrega(k)}><i />{t}</button>))}
              </div>
            </div>
            <img className="hero-foto cf-foto" src="/cafe/postres.jpg" alt="Cheesecake con chocolate, pastel de zanahoria y tarta de manzana sobre platos negros" />
          </div>
        </section>

        <nav className="cf-tabs" aria-label="Categorías del menú"><div className="contenedor cf-tabs-in">
          {PESTANAS.map(t => <button key={t.seccion} className={activa === t.seccion || (t.seccion === 'ccf' && activa === 'scf') || (t.seccion === 'snk' && activa === 'pan') ? 'on' : ''} onClick={() => ir(t.seccion)}>{t.etiqueta}</button>)}
        </div></nav>

        <div className="contenedor">
          <div className="cf-tablero">
            <div className="cf-tablero-top mono"><span>BEBIDAS</span><span>PRECIOS EN USD</span></div>
            <div className="cf-cols"><div className="cf-col">{bp('esp')}{bp('fil')}{bp('scf')}</div><div className="cf-col">{bp('ccf')}{bp('fri')}{bp('ext')}</div></div>
          </div>

          <div className="cf-acomp">
            <div className="cf-acomp-top"><h2>Para acompañar</h2><p className="suave">Precios en USD, IVA incluido</p></div>
            <div className="cf-acomp-grid">
              <div className="cf-acol cf-a1">{bp('snk')}{bp('pan')}</div>
              <div className="cf-acol cf-a2">{bp('pos')}</div>
              <img className="cf-foto2" src="/cafe/zanahoria.jpg" alt="Porción de pastel de zanahoria sobre un plato negro" loading="lazy" />
            </div>
          </div>
        </div>

        {n > 0 && <div className="cf-pedido" role="region" aria-label="Tu pedido"><div className="contenedor cf-pedido-in">
          <div className="cf-ped-txt"><span>{n} en tu pedido</span><small>{resumen.charAt(0).toUpperCase() + resumen.slice(1)}</small></div>
          <b className="cf-ped-total">{usd(total)}</b>
          <button className="btn" onClick={() => setNota(true)}>Continuar</button></div>
          {nota && <p className="cf-nota" role="status">Demostración: cerrar el pedido todavía no está diseñado y no se envía nada.</p>}</div>}
      </main>
      <Pie />
    </>
  )
}
