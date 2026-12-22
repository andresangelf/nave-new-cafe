import { Link, Navigate } from 'react-router-dom'
import { DotGrid } from '../components/DotGrid'
import { Encabezado, Pie } from '../components/Chrome'
import { Pase } from '../components/Pase'
import { NEGOCIO, SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { fromIso } from '../lib/fechas'

function ics(ref: string, f: string, desde: number, horas: number, sala: string) {
  const d = f.replace(/-/g, ''), t = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//NAVE Café//Demo//ES\r\nBEGIN:VEVENT\r\nUID:${ref}@nave-demo\r\nDTSTART:${d}T${t(desde)}\r\nDTEND:${d}T${t(desde + horas * 60)}\r\nSUMMARY:Sala ${sala} · NAVE Café (demostración)\r\nLOCATION:${NEGOCIO.direccion}\r\nEND:VEVENT\r\nEND:VCALENDAR`
}
export default function Listo() {
  const { ultima } = useApp()
  if (!ultima) return <Navigate to="/" replace />
  const { reserva: r, datos, ref } = ultima, sala = SALAS.find(s => s.id === r.sala)!
  const total = sala.precioHora * r.horas, nombre = datos.nombre.split(' ')[0]
  const bajar = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(ref, r.fecha, r.desde, r.horas, sala.nombre)], { type: 'text/calendar' })); a.download = `NAVE-${ref}.ics`; a.click() }
  void fromIso
  return (
    <>
      <Encabezado />
      <main className="listo" data-trama><div className="trama" aria-hidden><DotGrid /></div>
        <div className="contenedor listo-grid">
          <div>
            <h1 className="titulo-64">Listo, {nombre}.<br />{sala.nombre} es tuya.</h1>
            <p className="suave">Esto es una demostración: no se apartó ninguna sala ni se envió ningún mensaje.</p>
            <Pase r={r} nombre={datos.nombre} referencia={ref} total={total} />
            <p className="suave dir-t">Dirección</p><p>{NEGOCIO.direccion}</p>
            <div className="acciones"><a className="btn" href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a><button className="btn sec" onClick={bajar}>Agregar al calendario</button><Link to="/" className="enlace">Cambiar o cancelar</Link></div>
          </div>
          <img className={`listo-foto ${sala.id === 'eagle' ? 'ficha' : ''}`} src={sala.fotos[0]} alt={`Sala ${sala.nombre}`} />
        </div>
      </main>
      <Pie />
    </>
  )
}
