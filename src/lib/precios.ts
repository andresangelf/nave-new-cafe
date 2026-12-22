import type { Sala } from '../data/salas'
/** Precios de la reserva. Descuento de ESI: 10 % sobre el total (Figma, paso 3 con descuento). */
export const DESCUENTO_ESI = 0.1
export const base = (s: Sala, horas: number) => s.precioHora * horas
export const descuentoEsi = (total: number) => Math.round(total * DESCUENTO_ESI * 100) / 100
export const final = (s: Sala, horas: number, esi?: boolean) => base(s, horas) - (esi ? descuentoEsi(base(s, horas)) : 0)
export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`)
