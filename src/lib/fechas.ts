import { addDays, format, isSameDay, startOfDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { NEGOCIO } from '../data/salas'

export const hoy = () => startOfDay(new Date())
export const iso = (d: Date) => format(d, 'yyyy-MM-dd')
export const fromIso = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const largo = (d: Date) => { const t = format(d, "EEEE d 'de' MMMM", { locale: es }); return t[0].toUpperCase() + t.slice(1) }
export const corto = (d: Date) => { const t = format(d, 'EEE d MMM', { locale: es }).replace('.', ''); return t[0].toUpperCase() + t.slice(1) }
export const esHoy = (d: Date) => isSameDay(d, new Date())
export const cerrado = (d: Date) => NEGOCIO.cerrado.includes(iso(d))
export const cierre = (d: Date) => (d.getDay() === 0 ? 18 * 60 : 19 * 60) // domingo cierra a las 6 p. m.
export const APERTURA = 7 * 60

/** minutos desde 00:00 → «8:00 a. m.» */
export function hora(min: number, sufijo = true) {
  const h24 = Math.floor(min / 60), m = min % 60
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${String(m).padStart(2, '0')}${sufijo ? (h24 < 12 ? ' a. m.' : ' p. m.') : ''}`
}
export const ampm = (min: number) => (min < 720 ? 'a. m.' : 'p. m.')
export const dur = (h: number) => (h === 1 ? '1 hora' : h === 4 ? 'Medio día · 4 h' : h === 8 ? 'Día completo · 8 h' : `${h} horas`)
export const durCorta = (h: number) => (h === 1 ? '1 hora' : `${h} horas`)

/** próximos días reservables (no cerrados) */
export function proximosDias(n = 30) {
  const out: Date[] = []
  for (let i = 0; out.length < n && i < 90; i++) { const d = addDays(hoy(), i); if (!cerrado(d)) out.push(d) }
  return out
}
export const minutosAhora = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes() }

/** Primer día y hora con sentido para proponer: hoy si aún queda tiempo, si no el siguiente día abierto. */
export function propuestaInicial(): { fecha: string; desde: number } {
  const dias = proximosDias(3), h = new Date()
  const hoyAbierto = dias[0] && esHoy(dias[0]) && minutosAhora() + 60 < cierre(dias[0]) - 60
  if (hoyAbierto) return { fecha: iso(dias[0]), desde: Math.max(APERTURA, Math.ceil((minutosAhora() + 30) / 30) * 30) }
  void h
  const d = dias.find(x => !esHoy(x)) ?? dias[0]
  return { fecha: iso(d), desde: 8 * 60 }
}
