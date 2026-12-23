import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { DotGrid } from '../components/DotGrid'
import { Encabezado, Pie } from '../components/Chrome'
import { Pase } from '../components/Pase'
import { SelectorFechaHora } from '../components/SelectorFechaHora'
import { NEGOCIO, SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { ocupada } from '../lib/demo'
import { corto, fromIso, hora, largo } from '../lib/fechas'
import { bajarIcs } from '../lib/ics'
import { final } from '../lib/precios'

const wa = `https://wa.me/${NEGOCIO.telefono.replace(/\D/g, '')}`
const rango = (desde: number, horas: number) => `de ${hora(desde)} a ${hora(desde + horas * 60)}`

/** Mi reserva: ver, cambiar día u hora, cancelar. Figma 1242:6869 a 1242:7643. Demostración: el enlace solo vale en esta sesión. */
export default function MiReserva() {
  const { ref } = useParams(); const nav = useNavigate()
  const { ultima, reservas, bloqueos, cambiarReserva, cancelarReserva, setBusqueda, setSala } = useApp()
  const [modal, setModal] = useState<null | 'cambiar' | 'cancelar'>(null)
  const r = ultima?.reserva, sala = r ? SALAS.find(s => s.id === r.sala) : undefined
  const [nuevo, setNuevo] = useState(() => ({ fecha: r?.fecha ?? '', desde: r?.desde ?? 0, horas: r?.horas ?? 1 }))
  // Mientras se elige, la hora actual sigue siendo de la persona: no cuenta como ocupada para sí misma.
  const otras = useMemo(() => reservas.filter(x => x.id !== r?.id), [reservas, r?.id])
  if (!ultima || !r || !sala || ultima.ref !== ref) return (
    <><Encabezado /><main className="contenedor listo-vacio"><h1 className="titulo-40">No encontramos esa reserva</h1>
      <p className="suave">Esta es una demostración: el enlace de «Tu reserva» solo funciona en la misma sesión en que se hizo la reserva.</p>
      <Link className="btn" to="/">Reservar una sala</Link></main><Pie /></>)
  const { datos } = ultima, total = final(sala, r.horas, r.esi)
  const igual = nuevo.fecha === r.fecha && nuevo.desde === r.desde && nuevo.horas === r.horas
  const libre = !ocupada(sala, nuevo.fecha, nuevo.desde, nuevo.horas, bloqueos, otras)
  const abrirCambiar = () => { setNuevo({ fecha: r.fecha, desde: r.desde, horas: r.horas }); setModal('cambiar') }
  const guardar = () => {
    if (igual) return
    if (!libre) { setBusqueda({ personas: r.personas, ...nuevo }); setSala(sala.id); nav(`/salas?ocupada=${sala.id}`); return }
    cambiarReserva(r.id, nuevo); setModal(null)
  }
  const otrasSalas = () => { setBusqueda({ personas: r.personas, ...nuevo }); nav('/salas') }
  const foto = <img className={`listo-foto ${sala.id === 'eagle' ? 'ficha' : ''}`} src={sala.fotos[0]} alt={`Sala ${sala.nombre}`} />

  if (ultima.cancelada) return (
    <><Encabezado />
      <main className="listo" data-trama><div className="trama" aria-hidden><DotGrid /></div>
        <div className="contenedor listo-grid mi-cancelada"><div>
          <h1 className="titulo-64">Tu reserva<br />quedó cancelada</h1>
          <p className="suave">{sala.nombre}, {largo(fromIso(r.fecha)).toLowerCase()}, {rango(r.desde, r.horas)}<br />No se te cobró nada.</p>
          <div className="acciones"><Link className="btn" to="/">Reservar otra vez</Link><a className="enlace" href={wa} target="_blank" rel="noreferrer">¿Fue un error? Escríbenos</a></div>
        </div>{foto}</div></main><Pie /></>)

  return (
    <>
      <Encabezado />
      <main className="listo" data-trama><div className="trama" aria-hidden><DotGrid /></div>
        <div className="contenedor listo-grid"><div>
          <h1 className="titulo-64">Tu reserva<br />en {sala.nombre}</h1>
          <p className="suave">{largo(fromIso(r.fecha))}, {rango(r.desde, r.horas)}</p>
          <Pase r={r} nombre={datos.nombre} referencia={ultima.ref} total={total} />
          <p className="suave dir-t">Dirección</p><p>{NEGOCIO.direccion}</p><a className="enlace" href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a>
          <div className="acciones"><button className="btn" onClick={abrirCambiar}>Cambiar día u hora</button><Link className="btn sec" to={`/cafe?sala=${ultima.ref}`}>Pedir algo de la barra</Link><button className="btn sec" onClick={() => bajarIcs(ultima.ref, r.fecha, r.desde, r.horas, sala.nombre)}>Agregar al calendario</button><button className="enlace" onClick={() => setModal('cancelar')}>Cancelar reserva</button></div>
          <p className="suave">Cancelar no tiene costo. Pagas en persona, antes de entrar.</p>
        </div>{foto}</div>
      </main>
      <Pie />
      {modal === 'cambiar' && <div className="drawer-fondo centro-modal" onClick={() => setModal(null)}><div className="modal cambiar-modal" role="dialog" aria-modal="true" aria-labelledby="cm-t" onClick={e => e.stopPropagation()}>
        <div className="ho-cab"><h2 id="cm-t">Cambia el día o la hora</h2><button className="icono" aria-label="Cerrar" onClick={() => setModal(null)}><X size={22} /></button></div>
        <p className="suave">Tu hora actual sigue siendo tuya hasta que guardes el cambio.</p>
        <SelectorFechaHora incrustado sala={sala} valor={nuevo} onChange={setNuevo} bloqueos={bloqueos} extra={otras} />
        <dl className="cm-resumen"><div><dt>Ahora</dt><dd>{corto(fromIso(r.fecha))}, {rango(r.desde, r.horas)}</dd></div><div><dt>Pasa a</dt><dd><b>{corto(fromIso(nuevo.fecha))}, {rango(nuevo.desde, nuevo.horas)}</b></dd></div></dl>
        <div className="cm-acc"><button className="btn" disabled={igual} onClick={guardar}>Guardar cambio</button><button className="btn sec" onClick={otrasSalas}>Ver otras salas</button></div>
      </div></div>}
      {modal === 'cancelar' && <div className="drawer-fondo centro-modal" onClick={() => setModal(null)}><div className="modal hora-ocupada" role="alertdialog" aria-modal="true" aria-labelledby="cc-t" onClick={e => e.stopPropagation()}>
        <div className="ho-cab"><h2 id="cc-t">¿Cancelas tu reserva?</h2><button className="icono" aria-label="Cerrar" onClick={() => setModal(null)}><X size={22} /></button></div>
        <p className="suave">{sala.nombre} queda libre para otra persona. No tiene costo. Si solo cambió tu horario, puedes moverla.</p>
        <div className="ho-acc"><button className="btn" onClick={abrirCambiar}>Cambiar día u hora</button><button className="btn sec" onClick={() => { cancelarReserva(r.id); setModal(null) }}>Sí, cancelar la reserva</button></div>
      </div></div>}
    </>
  )
}
void Navigate
