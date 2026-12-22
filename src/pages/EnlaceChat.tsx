import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { SALAS } from '../data/salas'
import { ocupada } from '../lib/demo'
import { cerrado, fromIso, hoy, iso } from '../lib/fechas'
import { useApp } from '../lib/store'
import Confirmar from './Confirmar'

/**
 * Enlace que arma el chat (Figma, nota 1243:8509):
 * /confirmar?sala=artemis&dia=2026-12-29&hora=08:00&horas=2&personas=6&origen=whatsapp
 * Nombre y teléfono no viajan en la dirección. Todo libre abre el paso 3; hora ocupada, falta un dato
 * y fecha pasada o cerrada abren el paso 2 o el paso 1.
 */
export default function EnlaceChat() {
  const [q] = useSearchParams(), { busqueda, setBusqueda, setSala, bloqueos, reservas } = useApp()
  const [listo, setListo] = useState(false)
  const [d] = useState(() => {
    const chat = q.has('sala') || q.has('dia') || q.has('hora')
    const sala = SALAS.find(x => x.id === q.get('sala')), dia = q.get('dia'), hh = q.get('hora')?.match(/^(\d{1,2}):(\d{2})$/)
    const horas = Number(q.get('horas')), personas = Number(q.get('personas')) || busqueda.personas
    const desde = hh ? +hh[1] * 60 + +hh[2] : NaN
    const fecha = dia && /^\d{4}-\d{2}-\d{2}$/.test(dia) ? fromIso(dia) : null
    const completo = !!(sala && fecha && !Number.isNaN(desde) && sala.duraciones.includes(horas))
    const pasada = !!fecha && (fecha < hoy() || cerrado(fecha))
    const ocup = completo && !pasada && ocupada(sala!, dia!, desde, horas, bloqueos, reservas)
    const destino = !chat ? null : pasada ? '/' : !completo ? '/salas' : ocup ? `/salas?ocupada=${sala!.id}` : null
    return { chat, sala, fecha, pasada, desde, horas, personas, destino }
  })
  const { chat, sala, fecha, pasada, desde, horas, personas, destino } = d

  useEffect(() => {
    if (!chat) { setListo(true); return }
    if (fecha && !pasada) setBusqueda({ ...busqueda, personas, fecha: iso(fecha), ...(Number.isNaN(desde) ? {} : { desde }), ...(sala?.duraciones.includes(horas) ? { horas } : {}) })
    if (sala) setSala(sala.id)
    setListo(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!listo) return null
  if (destino) return <Navigate to={destino} replace />
  return <Confirmar chat={chat} />
}
