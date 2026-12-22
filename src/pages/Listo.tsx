import { Link, Navigate } from 'react-router-dom'
import { DotGrid } from '../components/DotGrid'
import { Encabezado, Pie } from '../components/Chrome'
import { Pase } from '../components/Pase'
import { NEGOCIO, SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { final } from '../lib/precios'
import { bajarIcs } from '../lib/ics'

export default function Listo() {
  const { ultima } = useApp()
  if (!ultima) return <Navigate to="/" replace />
  const { reserva: r, datos, ref } = ultima, sala = SALAS.find(s => s.id === r.sala)!
  const total = final(sala, r.horas, r.esi), nombre = datos.nombre.split(' ')[0]
  const bajar = () => bajarIcs(ref, r.fecha, r.desde, r.horas, sala.nombre)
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
            <div className="acciones"><a className="btn" href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a><button className="btn sec" onClick={bajar}>Agregar al calendario</button><Link to={`/reserva/${ref}`} className="enlace">Cambiar o cancelar</Link></div>
          </div>
          <img className={`listo-foto ${sala.id === 'eagle' ? 'ficha' : ''}`} src={sala.fotos[0]} alt={`Sala ${sala.nombre}`} />
        </div>
      </main>
      <Pie />
    </>
  )
}
