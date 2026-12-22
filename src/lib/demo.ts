// Disponibilidad y reservas de DEMOSTRACIÓN (deterministas). No hay base de datos real.
import { SALAS, type Sala } from '../data/salas'
import { APERTURA, cerrado, cierre, esHoy, fromIso, iso, minutosAhora } from './fechas'

export type Bloqueo = { id: string; salas: string[]; fecha: string; hasta: string; desde?: number; hastaMin?: number; motivo: string; nota?: string; por: string }
export type Reserva = { id: string; sala: string; fecha: string; desde: number; horas: number; nombre: string; personas: number; estado: 'pendiente' | 'en sala' | 'pagada' | 'terminó'; esi?: boolean; origen?: string }

function rng(seed: string) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19) }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 }
}
const NOMBRES = ['Marta Rivas', 'Diego Cañas', 'Sofía Luna', 'Inés Mar', 'Pablo Sol', 'Equipo de Iván Ríos', 'Grupo de Lucía Paz', 'Ana Girón', 'Café con Impacto', 'Luis Mena']

export function reservasDelDia(fecha: string): Reserva[] {
  const out: Reserva[] = []
  SALAS.forEach(s => {
    if (s.id === 'hangar') return
    const r = rng(s.id + fecha)
    const n = Math.floor(r() * 3) // 0..2 reservas
    let cursor = APERTURA + Math.floor(r() * 6) * 60
    for (let i = 0; i < n; i++) {
      const horas = 1 + Math.floor(r() * 3)
      if (cursor + horas * 60 > 18 * 60) break
      const nombre = NOMBRES[Math.floor(r() * NOMBRES.length)]
      out.push({ id: `${s.id}-${fecha}-${i}`, sala: s.id, fecha, desde: cursor, horas, nombre, personas: 2 + Math.floor(r() * (s.personas - 1)), estado: 'pendiente' })
      cursor += horas * 60 + 30 * (1 + Math.floor(r() * 5))
    }
  })
  return out
}

export function ocupada(sala: Sala, fecha: string, desde: number, horas: number, bloqueos: Bloqueo[], extra: Reserva[] = []) {
  const d = fromIso(fecha), fin = desde + horas * 60
  if (cerrado(d) || desde < APERTURA || fin > cierre(d)) return true
  if (esHoy(d) && desde <= minutosAhora()) return true
  const todas = [...reservasDelDia(fecha), ...extra.filter(r => r.fecha === fecha)]
  if (todas.some(r => r.sala === sala.id && desde < r.desde + r.horas * 60 && fin > r.desde)) return true
  return bloqueos.some(b => {
    if (!b.salas.includes(sala.id) || fecha < b.fecha || fecha > b.hasta) return false
    if (b.desde == null || b.hastaMin == null) return true
    return desde < b.hastaMin && fin > b.desde
  })
}

export function salasLibres(p: { personas: number; fecha: string; desde: number; horas: number }, bloqueos: Bloqueo[], extra: Reserva[]) {
  return SALAS.filter(s => {
    if (s.id === 'hangar' ? p.personas < 12 : p.personas > s.personas) return false
    if (!s.duraciones.includes(p.horas)) return false
    return !ocupada(s, p.fecha, p.desde, p.horas, bloqueos, extra)
  })
}

/** Próximas horas libres de hoy (tablero «Libres hoy»). */
export function libresHoy(bloqueos: Bloqueo[], extra: Reserva[], max = 4, diasMas = 0) {
  const dd = new Date(); dd.setDate(dd.getDate() + diasMas)
  const f = iso(dd), out: { sala: Sala; desde: number }[] = []
  const inicio = diasMas ? APERTURA : Math.ceil((minutosAhora() + 1) / 30) * 30
  for (let m = Math.max(inicio, APERTURA); m <= 18 * 60 && out.length < max; m += 30)
    for (const s of SALAS) if (s.id !== 'hangar' && out.length < max && !ocupada(s, f, m, 1, bloqueos, extra)) out.push({ sala: s, desde: m })
  return out
}

export const refReserva = () => 'NV' + Math.floor(1000 + Math.random() * 9000)
