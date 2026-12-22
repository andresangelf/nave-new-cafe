import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Buscador } from './Inicio'
import { Encabezado, Pie } from '../components/Chrome'
import { SkResultados } from '../components/Skeleton'
import { useApp } from '../lib/store'
import { salasLibres } from '../lib/demo'
import { fromIso, hoy, iso, largo, hora, durCorta } from '../lib/fechas'
import { useCarga } from '../hooks/useCarga'

export default function Salas() {
  const { busqueda: b, bloqueos, reservas, setSala, setBusqueda } = useApp(); const nav = useNavigate()
  const fecha = b.fecha || iso(hoy())
  const cargando = useCarga(900, `${b.personas}${fecha}${b.desde}${b.horas}`)
  const libres = useMemo(() => salasLibres({ ...b, fecha }, bloqueos, reservas), [b, fecha, bloqueos, reservas])
  return (
    <>
      <Encabezado />
      <div className="franja-buscador"><div className="contenedor"><Buscador /></div></div>
      <main className="contenedor resultados" aria-live="polite">
        {cargando ? <SkResultados /> : (<>
          <h1 className="titulo-40"><span className="azul">{libres.length}</span> {libres.length === 1 ? 'sala libre' : 'salas libres'}</h1>
          <p className="suave">{largo(fromIso(fecha))}, de {hora(b.desde)} a {hora(b.desde + b.horas * 60)}, para {b.personas} {b.personas === 1 ? 'persona' : 'personas'}</p>
          {libres.length === 0 && <div className="aviso"><b>Esa hora no tiene salas libres.</b> Probá con otra hora u otro día, o escribinos por WhatsApp al 2501 5032.</div>}
          <div className="grid-salas" style={{ marginTop: 32 }}>{libres.map(s => (
            <article key={s.id} className="tarjeta">
              <button className="tarjeta-foto" onClick={() => { setSala(s.id); setBusqueda({ ...b, fecha }); nav(`/sala/${s.id}`) }} aria-label={`Ver ${s.nombre}`}><img src={s.fotos[0]} alt={`Sala ${s.nombre}`} loading="lazy" /></button>
              <div className="tarjeta-info"><h3>{s.nombre}</h3><p className="precio">${s.precioHora * b.horas}<small> total</small></p>
                <p className="suave">Hasta {s.personas} personas · {durCorta(b.horas)} × ${s.precioHora}</p>
                <button className="btn chico" onClick={() => { setSala(s.id); setBusqueda({ ...b, fecha }); nav(`/sala/${s.id}`) }}>Reservar</button></div>
            </article>))}</div></>)}
      </main>
      <Pie />
    </>
  )
}
