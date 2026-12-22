import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'
import { Plane } from 'lucide-react'
import { hora, ampm, corto, fromIso, durCorta } from '../lib/fechas'
import type { Reserva } from '../lib/demo'
import { LOGO_PATHS, LOGO_VIEWBOX } from './logoPaths'
import { SALAS } from '../data/salas'
import { money } from '../lib/precios'

/** Pase con estética de boleto de aviación: Code 128 con la referencia (Figma 1226:5385). */
export function Pase({ r, nombre, referencia, total }: { r: Reserva; nombre: string; referencia: string; total: number }) {
  const bc = useRef<SVGSVGElement>(null)
  const sala = SALAS.find(s => s.id === r.sala)!
  useEffect(() => { if (bc.current) JsBarcode(bc.current, referencia, { format: 'CODE128', displayValue: false, height: 56, width: 1.6, margin: 0, lineColor: '#012436' }) }, [referencia])
  const f = corto(fromIso(r.fecha))
  return (
    <div className="pase" aria-label={`Pase de reserva ${referencia}`}>
      <div className="pase-cuerpo">
        <div className="pase-top"><svg className="pase-logo" width="125" height="16" viewBox={LOGO_VIEWBOX} aria-label="NAVE Café" dangerouslySetInnerHTML={{ __html: LOGO_PATHS }} /><span className="eyebrow">Pase de reserva</span></div>
        <div className="pase-horas">
          <div><small>Desde</small><b className="mono">{hora(r.desde, false)}</b><small>{ampm(r.desde)}</small></div>
          <div className="pase-avion"><Plane size={18} /><small>{durCorta(r.horas)}</small></div>
          <div><small>Hasta</small><b className="mono">{hora(r.desde + r.horas * 60, false)}</b><small>{ampm(r.desde + r.horas * 60)}</small></div>
        </div>
        <dl className="pase-datos">
          <div><dt>A nombre de</dt><dd>{nombre}</dd></div><div><dt>Día</dt><dd>{f}</dd></div><div><dt>Personas</dt><dd>{r.personas}</dd></div>
          <div><dt>Sala</dt><dd>{sala.nombre}</dd></div><div><dt>Dónde</dt><dd>Planta baja</dd></div><div><dt>Total, en el local</dt><dd>{money(total)}</dd></div>
        </dl>
      </div>
      <div className="pase-talon">
        <small>{sala.codigo}</small><b className="mono">{sala.nombre.toUpperCase()}</b><span>{f}</span><span>{hora(r.desde)} a {hora(r.desde + r.horas * 60)}</span>
        <svg ref={bc} aria-hidden /><small className="mono">{referencia}</small>
      </div>
    </div>
  )
}
