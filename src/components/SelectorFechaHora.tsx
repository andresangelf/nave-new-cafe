import { useEffect, useRef, useState } from 'react'
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, isSameDay, isSameMonth, startOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { APERTURA, cerrado, cierre, dur, fromIso, hoy, hora, iso } from '../lib/fechas'
import { ocupada, type Bloqueo, type Reserva } from '../lib/demo'
import type { Sala } from '../data/salas'

type V = { fecha: string; desde: number; horas: number }
/** Calendario + horas libres + duración (Figma «Al elegir día y hora»). Horas libres sin caja, elegida resaltada, ocupadas tachadas. */
export function SelectorFechaHora({ sala, valor, onChange, bloqueos, extra, onCerrar = () => {}, incrustado = false }: { incrustado?: boolean; sala: Sala; valor: V; onChange: (v: V) => void; bloqueos: Bloqueo[]; extra: Reserva[]; onCerrar?: () => void }) {
  const [mes, setMes] = useState(startOfMonth(fromIso(valor.fecha)))
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (incrustado) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    const c = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onCerrar() }
    addEventListener('keydown', k); setTimeout(() => addEventListener('mousedown', c))
    return () => { removeEventListener('keydown', k); removeEventListener('mousedown', c) }
  }, [onCerrar, incrustado])

  const dias = eachDayOfInterval({ start: mes, end: endOfMonth(mes) })
  const offset = (getDay(mes) + 6) % 7
  const sel = fromIso(valor.fecha)
  const f = fromIso(valor.fecha)
  const slots: number[] = []
  for (let m = APERTURA; m < cierre(f); m += 30) slots.push(m)

  return (
    <>
    {!incrustado && <div className="sel-fondo show-m" aria-hidden />}
    <div className={`selector ${incrustado ? 'incrustado' : ''}`} role={incrustado ? 'group' : 'dialog'} aria-label="Elegir día y hora" ref={ref}>
      {!incrustado && <div className="sel-cab show-m"><b>Día y hora</b><button className="icono" onClick={onCerrar} aria-label="Cerrar"><X size={22} /></button></div>}
      <div className="sel-cal">
        <div className="sel-mes"><button className="icono" onClick={() => setMes(addMonths(mes, -1))} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
          <b>{format(mes, 'LLLL yyyy', { locale: es }).replace(/^./, c => c.toUpperCase())}</b>
          <button className="icono" onClick={() => setMes(addMonths(mes, 1))} aria-label="Mes siguiente"><ChevronRight size={18} /></button></div>
        <div className="sel-dias">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="sel-dow">{d}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={'o' + i} />)}
          {dias.map(d => {
            const pasado = d < hoy(), no = pasado || cerrado(d) || !isSameMonth(d, mes)
            return <button key={d.toISOString()} disabled={no} aria-pressed={isSameDay(d, sel)} aria-label={format(d, "d 'de' MMMM", { locale: es })}
              className={`dia ${isSameDay(d, sel) ? 'elegido' : ''} ${isSameDay(d, hoy()) ? 'hoy' : ''}`} onClick={() => onChange({ ...valor, fecha: iso(d) })}>{d.getDate()}</button>
          })}
        </div>
        <p className="sel-t">¿Cuánto tiempo?</p>
        <div className="sel-dur">{sala.duraciones.map(h => <button key={h} className={`opcion ${valor.horas === h ? 'elegida' : ''}`} aria-pressed={valor.horas === h} onClick={() => onChange({ ...valor, horas: h })}>{dur(h)}</button>)}</div>
      </div>
      <div className="sel-horas">
        {[['Mañana', slots.filter(m => m < 720)], ['Tarde', slots.filter(m => m >= 720)]].map(([t, l]) => (
          <div key={t as string}><p className="sel-t">{t as string}</p>
            <div className="horas">{(l as number[]).map(m => {
              const oc = ocupada(sala, valor.fecha, m, valor.horas, bloqueos, extra)
              return <button key={m} disabled={oc} aria-pressed={valor.desde === m} className={`hora mono ${valor.desde === m ? 'elegida' : ''} ${oc ? 'ocupada' : ''}`} onClick={() => { onChange({ ...valor, desde: m }) }}>{hora(m, false)}</button>
            })}</div></div>
        ))}
        {!incrustado && <button className="btn sel-listo" style={{ marginTop: 16 }} onClick={onCerrar}><span className="hide-m">Listo</span><span className="show-m">Listo, {hora(valor.desde)} a {hora(valor.desde + valor.horas * 60)}</span></button>}
      </div>
    </div>
    </>
  )
}
