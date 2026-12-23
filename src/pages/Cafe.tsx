import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import { Encabezado, Pie } from '../components/Chrome'
import { DotGrid } from '../components/DotGrid'
import { PESTANAS, SECCIONES, usd, type Producto, type Seccion } from '../data/cafe'
import '../styles/cafe.css'
import { Cantidad, Opciones, TuPedido } from '../components/PedidoPaneles'
import { useApp } from '../lib/store'
import { opcionesDe, usePedido, type Linea } from '../lib/pedido'
const sec = (id: string) => SECCIONES.find(s => s.id === id)!

function Fila({ it }: { it: Producto }) {
  const { lineas, agregar, sumar, agotados } = usePedido(), { abrir, verPedido } = useContext(Acc), agot = it.agotado || agotados.includes(it.id)
  const mias = lineas.filter(l => l.id === it.id), cant = mias.reduce((a, l) => a + l.cant, 0), doble = it.precios.length === 2
  const unica = mias.length === 1 ? mias[0] : null
  const mas = () => (doble ? abrir(it) : agregar(it, null))
  const menos = () => (mias.length > 1 ? verPedido() : sumar(mias[0].key, -1))
  return (
    <li className={`cf-fila ${agot ? 'agotado' : ''} ${unica?.opc ? 'en-ped' : ''}`}>
      <div className="cf-nom"><span>{it.nombre}</span>{agot ? <small>Agotado</small> : it.nota && <small>{it.nota}</small>}
        {unica?.detalle && <small className="cf-det">{unica.detalle}</small>}</div>
      <div className={`cf-precios ${doble ? 'dos' : ''}`}>{it.precios.map((x, i) => <b key={i} className="mono">{it.extra ? '+' : ''}{usd(x)}</b>)}</div>
      {unica?.opc && <b className="cf-elegido mono">{usd(unica.unit)}</b>}
      {it.extra || agot ? <span className="cf-mas vacio" /> : <span className="cf-ctrl">
        {cant > 0 && <><button className="cf-mas" onClick={menos} aria-label={`Quitar uno de ${it.nombre}`}><Minus size={18} /></button><b className="cf-n mono" aria-live="polite">{cant}</b></>}
        <button className="cf-mas" onClick={mas} aria-label={`Agregar ${it.nombre}`}><Plus size={22} /></button></span>}
    </li>
  )
}
const Acc = createContext<{ abrir: (p: Producto) => void; verPedido: () => void }>({ abrir: () => {}, verPedido: () => {} })

function Bloque({ s }: { s: Seccion }) {
  return (
    <section id={`cf-${s.id}`} className={`cf-sec cf-${s.id}`} aria-labelledby={`t-${s.id}`}>
      <header className="cf-sec-cab"><span className="cf-cod mono">{s.codigo}</span><h3 id={`t-${s.id}`}>{s.titulo}</h3>
        {s.tamanos && <span className="cf-tam mono"><span>{s.tamanos[0]}</span><span>{s.tamanos[1]}</span></span>}</header>
      <ul>{s.items.map(it => <Fila key={it.id} it={it} />)}</ul>
    </section>
  )
}

export default function Cafe() {
  const { entrega, setEntrega, n, total, lineas, deshacer, limpiarAviso, setSalaRef } = usePedido(), { ultima } = useApp()
  const [activa, setActiva] = useState('esp'), [opc, setOpc] = useState<{ p: Producto; editar?: Linea } | null>(null), [ver, setVer] = useState(false)
  const [params] = useSearchParams()
  useEffect(() => { const r = params.get('sala'); if (r) { setSalaRef(r); setEntrega('sala') } }, [params, setSalaRef, setEntrega])
  useEffect(() => { if (!deshacer) return; const t = setTimeout(limpiarAviso, 6000); return () => clearTimeout(t) }, [deshacer, limpiarAviso])
  const resumen = useMemo(() => { const nom = lineas.map(l => (l.cant > 1 ? `${l.cant} ` : '') + l.nombre.toLowerCase()); return nom.length < 2 ? nom.join('') : nom.slice(0, -1).join(', ') + ' y ' + nom[nom.length - 1] }, [lineas])
  const prodDe = (id: string) => SECCIONES.flatMap(x => x.items).find(i => i.id === id)!

  useEffect(() => {
    const els = PESTANAS.map(p => document.getElementById(`cf-${p.seccion}`)!).filter(Boolean)
    const o = new IntersectionObserver(es => { const v = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActiva(v.target.id.replace('cf-', '')) }, { rootMargin: '-140px 0px -60% 0px' })
    els.forEach(e => o.observe(e)); return () => o.disconnect()
  }, [])
  const ir = (id: string) => { setActiva(id); document.getElementById(`cf-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const bp = (id: string) => <Bloque s={sec(id)} />

  return (
    <>
      <Encabezado />
      <Acc.Provider value={{ abrir: p => setOpc({ p }), verPedido: () => setVer(true) }}>
      <main className="fondo-claro cafe">
        <section className="hero cf-hero" data-trama>
          <div className="trama" aria-hidden><DotGrid /></div>
          <div className="contenedor hero-grid">
            <div className="hero-txt">
              <h1 className="titulo-88">Café de <span className="grad-texto">especialidad</span></h1>
              <p className="suave">Ven cuando quieras, sin reservar.<br />Si estás en una sala, te lo llevamos.</p>
              <div className="cf-entrega" role="radiogroup" aria-label="¿Cómo lo quieres?">
                {([['llevar', 'Para llevar'], ['sala', 'A mi sala']] as const).map(([k, t]) => (
                  <button key={k} role="radio" aria-checked={entrega === k} className={`cf-radio ${entrega === k ? 'on' : ''}`} onClick={() => setEntrega(k)}><i />{t}</button>))}
              </div>
            </div>
            <img className="hero-foto cf-foto" src="/cafe/postres.jpg" alt="Cheesecake con chocolate, pastel de zanahoria y tarta sobre platos negros" />
          </div>
        </section>

        {ultima && params.get('sala') === ultima.ref && <p className="cf-sala-aviso contenedor">Tu reserva ya quedó lista. Este pedido va a tu sala. <Link to="/listo" className="enlace">Ver mi reserva</Link></p>}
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
          <button className="btn" onClick={() => setVer(true)}>Ver pedido</button></div></div>}
        {deshacer && <div className="toast cf-toast" role="status">{deshacer.texto}<button className="enlace" onClick={deshacer.ok}>Deshacer</button></div>}
        {opc && <Opciones key={opc.editar?.key ?? opc.p.id} p={opc.p} editar={opc.editar} onCerrar={() => setOpc(null)} />}
        {ver && <TuPedido onCerrar={() => setVer(false)} onCambiar={l => { setVer(false); setOpc({ p: prodDe(l.id), editar: l }) }} />}
      </main>
      </Acc.Provider>
      <Pie />
    </>
  )
}
