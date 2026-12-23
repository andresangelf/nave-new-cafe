import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { SALAS, type Sala } from '../data/salas'
import { Buscador } from './Inicio'
import { Encabezado, Pie } from '../components/Chrome'
import { SkResultados } from '../components/Skeleton'
import { useApp } from '../lib/store'
import { ocupada, salasLibres } from '../lib/demo'
import { fromIso, hoy, iso, largo, hora, durCorta } from '../lib/fechas'
import { useCarga } from '../hooks/useCarga'

export default function Salas() {
  const { busqueda: b, bloqueos, reservas, setSala, setBusqueda } = useApp(); const nav = useNavigate()
  const [params] = useSearchParams(), [choque, setChoque] = useState<Sala | null>(null)
  const fecha = b.fecha || iso(hoy())
  const cargando = useCarga(900, `${b.personas}${fecha}${b.desde}${b.horas}`)
  const libres = useMemo(() => salasLibres({ ...b, fecha }, bloqueos, reservas), [b, fecha, bloqueos, reservas])
  const horaLibre = (sa: Sala) => Array.from({ length: 24 }, (_, i) => 7 * 60 + i * 30).find(m => m > b.desde && !ocupada(sa, fecha, m, b.horas, bloqueos, reservas))
  const alternativas = (sa: Sala) => ({ otraSala: SALAS.find(x => x.id !== sa.id && x.personas >= b.personas && x.duraciones.includes(b.horas) && !ocupada(x, fecha, b.desde, b.horas, bloqueos, reservas)), otraHora: horaLibre(sa) })
  // «?ocupada=artemis» muestra el aviso de Figma «Esa hora se acaba de ocupar» como demostración.
  const forzada = params.get('ocupada')
  useEffect(() => { const sa = SALAS.find(x => x.id === forzada); if (sa && !cargando) setChoque(sa) }, [forzada, cargando])
  const lista = useMemo(() => forzada ? SALAS.filter(x => x.id === forzada || libres.some(l => l.id === x.id)) : libres, [forzada, libres])
  const ir = (sa: Sala, desde?: number) => { setSala(sa.id); setBusqueda({ ...b, fecha, ...(desde != null ? { desde } : {}) }); nav(`/sala/${sa.id}`) }
  const reservar = (sa: Sala) => { if (ocupada(sa, fecha, b.desde, b.horas, bloqueos, reservas) || sa.id === forzada) setChoque(sa); else ir(sa) }
  const alt = choque ? alternativas(choque) : null
  return (
    <>
      <Encabezado />
      <div className="franja-buscador"><div className="contenedor"><Buscador /></div></div>
      <main className="contenedor resultados" aria-live="polite">
        {cargando ? <SkResultados /> : (<>
          <h1 className="titulo-40"><span className="azul">{libres.length}</span> {libres.length === 1 ? 'sala libre' : 'salas libres'}</h1>
          <p className="suave">{largo(fromIso(fecha))}, de {hora(b.desde)} a {hora(b.desde + b.horas * 60)}, para {b.personas} {b.personas === 1 ? 'persona' : 'personas'}</p>
          {libres.length === 0 && <div className="aviso"><b>Esa hora no tiene salas libres.</b> Prueba con otra hora u otro día, o escríbenos por WhatsApp al 2501 5032.</div>}
          <div className="grid-salas" style={{ marginTop: 32 }}>{lista.map(s => { const oc = s.id === forzada || ocupada(s, fecha, b.desde, b.horas, bloqueos, reservas), sig = oc ? horaLibre(s) : undefined; return (
            <article key={s.id} className={`tarjeta ${oc ? 'oc' : ''}`}>
              <button className="tarjeta-foto" onClick={() => ir(s)} aria-label={`Ver ${s.nombre}`}><img src={s.fotos[0]} alt={`Sala ${s.nombre}`} loading="lazy" /></button>
              <div className="tarjeta-info"><h3>{s.nombre}</h3><p className="precio">${s.precioHora * b.horas}<small> total</small></p>
                <p className="suave">{oc ? 'Ocupada a esa hora' : <>Hasta {s.personas} personas · {durCorta(b.horas)} × ${s.precioHora}</>}</p>
                {oc ? (sig != null && <button className="btn sec chico" onClick={() => ir(s, sig)}>Ver {hora(sig)}</button>) : <button className="btn chico" onClick={() => reservar(s)}>Reservar</button>}</div>
            </article>) })}</div></>)}
      </main>
      {choque && alt && <div className="drawer-fondo centro-modal" onClick={() => setChoque(null)}><div className="modal hora-ocupada" role="dialog" aria-modal="true" aria-labelledby="ho-t" onClick={e => e.stopPropagation()}>
        <div className="ho-cab"><h2 id="ho-t">Esa hora se acaba de ocupar</h2><button className="icono" aria-label="Cerrar" onClick={() => setChoque(null)}><X size={22} /></button></div>
        <p className="suave">{choque.nombre} ya no está libre a las {hora(b.desde)} {alt.otraSala && alt.otraHora != null ? 'Te quedan estas dos opciones:' : 'Te queda esta opción:'}</p>
        <div className="ho-acc">{alt.otraSala && <button className="btn" onClick={() => ir(alt.otraSala!)}>{alt.otraSala.nombre} a la misma hora<span className="hide-m">, ${alt.otraSala.precioHora * b.horas}</span></button>}
          {alt.otraHora != null && <button className="btn sec" onClick={() => ir(choque, alt.otraHora)}>{choque.nombre} a las {hora(alt.otraHora)}<span className="hide-m">, ${choque.precioHora * b.horas}</span></button>}</div>
      </div></div>}
      <Pie />
    </>
  )
}
