import { useMemo } from 'react'
import { addDays } from 'date-fns'
import { useNavigate, Link } from 'react-router-dom'
import { DotGrid } from '../components/DotGrid'
import { Select } from '../components/Campos'
import { SkTablero, Sk } from '../components/Skeleton'
import { SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { libresHoy } from '../lib/demo'
import { ampm, corto, largo, dur, hora, iso, proximosDias, fromIso } from '../lib/fechas'
import { useCarga } from '../hooks/useCarga'
import { Encabezado, Pie } from '../components/Chrome'

export const HORAS = Array.from({ length: 21 }, (_, i) => 7 * 60 + i * 30)
export const PERSONAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30, 40, 50, 70]

export function Buscador({ onBuscar }: { onBuscar?: () => void }) {
  const { busqueda: b, setBusqueda } = useApp(); const nav = useNavigate()
  const dias = useMemo(() => proximosDias(30), [])
  const fecha = b.fecha || iso(dias[0])
  if (!dias.some(d => iso(d) === fecha)) dias.unshift(fromIso(fecha))
  return (
    <form className="buscador" onSubmit={e => { e.preventDefault(); setBusqueda({ ...b, fecha }); nav('/salas'); onBuscar?.() }}>
      <Select etiqueta="¿Cuántos son?" value={b.personas} onChange={e => setBusqueda({ ...b, fecha, personas: +e.target.value })}>{PERSONAS.map(n => <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>)}</Select>
      <Select etiqueta="¿Qué día?" value={fecha} onChange={e => setBusqueda({ ...b, fecha: e.target.value })}>{dias.map(d => <option key={iso(d)} value={iso(d)}>{largo(d)}</option>)}</Select>
      <Select etiqueta="¿A qué hora?" value={b.desde} onChange={e => setBusqueda({ ...b, fecha, desde: +e.target.value })}>{HORAS.map(m => <option key={m} value={m}>{hora(m)}</option>)}</Select>
      <Select etiqueta="¿Cuánto tiempo?" value={b.horas} onChange={e => setBusqueda({ ...b, fecha, horas: +e.target.value })}>{[1, 2, 3, 4, 8].map(h => <option key={h} value={h}>{dur(h)}</option>)}</Select>
      <button className="btn buscar" type="submit">Ver salas libres</button>
    </form>
  )
}

export default function Inicio() {
  const { bloqueos, reservas, setSala, setBusqueda, busqueda } = useApp(); const nav = useNavigate()
  const cargando = useCarga(800)
  const libresDeHoy = useMemo(() => libresHoy(bloqueos, reservas), [bloqueos, reservas])
  const manana = libresDeHoy.length === 0
  const libres = useMemo(() => (manana ? libresHoy(bloqueos, reservas, 4, 1) : libresDeHoy), [manana, libresDeHoy, bloqueos, reservas])
  const elegir = (id: string, desde?: number) => { setSala(id); if (desde != null) setBusqueda({ ...busqueda, desde, fecha: iso(addDays(new Date(), manana ? 1 : 0)), horas: 1 }); nav(`/sala/${id}`) }
  const hangar = SALAS.find(s => s.id === 'hangar')!
  return (
    <>
      <Encabezado />
      <main className="fondo-claro">
        <section className="hero" data-trama>
          <div className="trama" aria-hidden><DotGrid /></div>
          <div className="contenedor hero-grid">
            <div className="hero-txt">
              <h1 className="titulo-88">Reserva tu sala <span className="grad-texto">desde $15 la hora</span></h1>
              <p className="suave">Sin crear cuenta. Pagas en el local.</p>
            </div>
            <img className="hero-foto hide-m" src={SALAS[3].fotos[0]} alt="Sala Artemis, con pared de ladrillo naranja y televisión" />
          </div>
        </section>
        <div className="contenedor"><Buscador />
          {cargando ? <div style={{ marginTop: 32 }}><SkTablero /></div> : (
            <section className="tablero" aria-label="Horas libres">
              <div className="tablero-top"><span className="eyebrow ambar">{manana ? 'Libres mañana' : 'Libres hoy'}</span><span className="eyebrow muted">{corto(addDays(new Date(), manana ? 1 : 0)).toUpperCase()}</span></div>
                            {libres.map(({ sala, desde }) => (
                <div className="fila-tablero" key={sala.id + desde}>
                  <div className="fila-id"><span className="mono hora-t">{hora(desde, false)}<small>{ampm(desde)}</small></span>
                  <span className="mono sala-t">{sala.nombre.split(' ')[0].toUpperCase()}</span></div>
                  <span className="hide-m">{sala.personas} personas</span><span className="hide-m">${sala.precioHora} / hora</span><span className="show-m detalle">{sala.personas} personas · ${sala.precioHora} / hora</span>
                  <button className="btn chico" onClick={() => elegir(sala.id, desde)}>Reservar</button>
                </div>))}
            </section>)}
          <section id="salas" className="seccion">
            <div className="seccion-top"><h2>Salas por hora</h2><p className="suave hide-m">Todas con televisión, aire acondicionado, pizarra, WiFi, agua y café.</p></div>
            {cargando ? <div className="grid-salas">{Array.from({ length: 6 }, (_, i) => <div key={i}><Sk className="foto" /><Sk w="60%" h={20} style={{ marginTop: 12 }} /></div>)}</div> : (
              <div className="grid-salas compacta">{SALAS.filter(s => s.id !== 'hangar').map(s => (
                <article key={s.id} className="tarjeta">
                  <button className="tarjeta-foto" onClick={() => elegir(s.id)} aria-label={`Ver ${s.nombre}`}><img src={s.fotos[0]} alt={`Sala ${s.nombre}`} loading="lazy" /></button>
                  <div className="tarjeta-info"><h3>{s.nombre}</h3><p className="precio">${s.precioHora}<small> / hora</small></p>
                    <p className="suave">Hasta {s.personas} personas</p><button className="btn chico" onClick={() => elegir(s.id)}>Reservar</button></div>
                </article>))}</div>)}
          </section>
          <section className="hangar">
            <img src={hangar.fotos[0]} alt="Hangar, salón con mesas y el letrero «Houston, tenemos una idea»" loading="lazy" />
            <div className="hangar-panel" data-trama><div className="trama todo" aria-hidden><DotGrid /></div><div style={{ position: 'relative', zIndex: 1 }}><h2>Hangar</h2><p>Para eventos de hasta 70 personas</p><p className="precio">$60<small> / hora</small></p>
              <button className="btn" onClick={() => elegir('hangar')}>Reservar</button></div></div>
          </section>
        </div>
      </main>
      <Pie />
    </>
  )
}
export { Link, fromIso }
