import { useEffect, useRef } from 'react'
import { Link, Navigate } from 'react-router-dom'
import JsBarcode from 'jsbarcode'
import { Plane } from 'lucide-react'
import { DotGrid } from '../components/DotGrid'
import { Encabezado, Pie } from '../components/Chrome'
import { LOGO_PATHS, LOGO_VIEWBOX } from '../components/logoPaths'
import { NEGOCIO } from '../data/salas'
import { usd } from '../data/cafe'
import { usePedido } from '../lib/pedido'
import { ampm, hora } from '../lib/fechas'

/** Pedido recibido (Figma 1254:12471) con pase de pedido (1254:12339). Demostración. */
export default function CafeListo() {
  const { hecho: h, cancelar, pedidos } = usePedido(), bc = useRef<SVGSVGElement>(null)
  useEffect(() => { if (bc.current && h) JsBarcode(bc.current, h.ref, { format: 'CODE128', displayValue: false, height: 56, width: 1.6, margin: 0, lineColor: '#012436' }) }, [h])
  if (!h) return <Navigate to="/cafe" replace />
  const eq = pedidos.find(p => p.id === h.ref)?.estado ?? 'recibido', nombre = h.nombre.split(' ')[0], cancelado = eq === 'cancelado'
  const etapa = eq === 'listo' || eq === 'entregado' ? 'Listo' : eq === 'preparando' ? 'En preparación' : 'Recibido', pos = eq === 'listo' || eq === 'entregado' ? 100 : eq === 'preparando' ? 50 : 0, n = h.lineas.reduce((a, l) => a + l.cant, 0)
  const resumen = h.lineas.map(l => `${l.cant} ${l.nombre.toLowerCase()}${l.cant > 1 ? 's' : ''}`).join(' y ')
  const wa = `https://wa.me/50325015032?text=${encodeURIComponent(`Hola, escribo por mi pedido ${h.ref}.`)}`
  return (
    <>
      <Encabezado />
      <main className="listo" data-trama><div className="trama" aria-hidden><DotGrid /></div>
        <div className="contenedor listo-grid">
          <div>
            <h1 className="titulo-64">{cancelado ? <>Pedido cancelado.<br />Sin costo.</> : eq === 'listo' ? <>{nombre}, tu pedido<br />está listo.</> : <>Listo, {nombre}.<br />Te esperamos.</>}</h1>
            <p className="suave">Esto es una demostración: no se envió ningún pedido ni mensaje.</p>{!cancelado && eq !== "listo" && <p className="suave">Aquí ves cuándo está listo.</p>}
            {!cancelado && <div className="pase pase-pedido" aria-label={`Pase de pedido ${h.ref}`}>
              <div className="pase-cuerpo">
                <div className="pase-top"><svg className="pase-logo" width="125" height="16" viewBox={LOGO_VIEWBOX} aria-label="NAVE Café" dangerouslySetInnerHTML={{ __html: LOGO_PATHS }} /><span className="eyebrow">Pedido</span></div>
                <div className="pase-horas">
                  <div><small>Hora</small><b className="mono">{hora(h.hora, false)}</b><small>{ampm(h.hora)}</small></div>
                  <div className="pase-avion pase-linea"><span className="pase-pista"><Plane size={18} style={{ left: `${pos}%` }} /></span><small>{etapa}</small></div>
                  <div><small>Dónde</small><b className="mono">{h.entrega === 'llevar' ? 'BARRA' : (h.sala ?? 'SALA').toUpperCase()}</b><small>{h.entrega === 'llevar' ? 'Para llevar' : 'A tu sala'}</small></div>
                </div>
                <dl className="pase-datos">
                  <div><dt>A nombre de</dt><dd>{h.nombre}</dd></div><div><dt>Día</dt><dd>{h.diaCorto}</dd></div><div><dt>Productos</dt><dd>{n}</dd></div>
                  <div className="ancho"><dt>Pedido</dt><dd>{resumen}</dd></div><div><dt>{h.entrega === 'llevar' ? 'Total, en la barra' : 'Total, con la sala'}</dt><dd>{usd(h.total)}</dd></div>
                </dl>
              </div>
              <div className="pase-talon"><small>PEDIDO</small><b className="mono">{h.ref}</b><span>{h.diaCorto}</span><span>{hora(h.hora)}</span><svg ref={bc} aria-hidden /><small className="mono">{h.ref}</small></div>
            </div>}
            <p className="suave dir-t">Dirección</p><p>{NEGOCIO.direccion}</p>
            <div className="acciones"><a className="btn" href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a><a className="btn sec" href={wa} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
              {cancelado ? <Link to="/cafe" className="enlace">Hacer otro pedido</Link> : eq === 'recibido' && <button className="enlace" onClick={cancelar}>Cancelar pedido</button>}</div>
          </div>
          <img className="listo-foto" src="/cafe/postres.jpg" alt="Cheesecake, pastel de zanahoria y tarta" />
        </div>
      </main>
      <Pie />
    </>
  )
}
