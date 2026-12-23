import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SECCIONES, type Producto } from '../data/cafe'
import { minutosAhora } from './fechas'

/** Pedido de Café (Figma 1253 y 1254). Todo es demostración: confirmar no envía nada. */
export const LECHES = ['Regular', 'Avena', 'Almendra', 'Soya'], JARABES = ['Vainilla', 'Caramelo', 'Avellana']
export const EXTRA_LECHE = 0.75, EXTRA_JARABE = 0.5, EXTRA_SHOT = 0.75
// Opciones por bebida: confirmadas por Ángel (23 dic): leche vegetal en bebidas con leche, jarabe en todas, shot en las de café.
const CON_LECHE = ['cappuccino', 'latte', 'latte-sab', 'mocha', 'choco', 'chai', 'matcha', 'frappe', 'frappe-sab', 'iced-latte', 'iced-latte-sab', 'iced-mocha']
const CON_CAFE = ['americano', 'cappuccino', 'latte', 'latte-sab', 'mocha', 'frappe', 'frappe-sab', 'iced-coffee', 'iced-latte', 'iced-latte-sab', 'iced-mocha', 'coldbrew']
const SABORIZADAS = ['latte-sab', 'frappe-sab', 'iced-latte-sab']

export type Opc = { tam: number; leche: string; jarabe: string; shot: boolean }
export type Linea = { key: string; id: string; nombre: string; unit: number; cant: number; detalle: string; opc: Opc | null }
export type PedidoHecho = { ref: string; nombre: string; whatsapp: string; entrega: 'llevar' | 'sala'; hora: number; dia: string; diaCorto: string; sala?: string; salaCod?: string; lineas: Linea[]; total: number; estado?: 'recibido' | 'cancelado' }

export const seccionDe = (id: string) => SECCIONES.find(s => s.items.some(i => i.id === id))!
export const opcionesDe = (p: Producto) => ({ dos: p.precios.length === 2, leche: CON_LECHE.includes(p.id), shot: CON_CAFE.includes(p.id), saborizada: SABORIZADAS.includes(p.id) })
export const porDefecto = (p: Producto): Opc => ({ tam: 0, leche: 'Regular', jarabe: SABORIZADAS.includes(p.id) ? JARABES[0] : 'Sin jarabe', shot: false })
export function precioUnit(p: Producto, o: Opc | null) {
  if (!o) return p.precios[0]
  const x = opcionesDe(p)
  return p.precios[o.tam] + (x.leche && o.leche !== 'Regular' ? EXTRA_LECHE : 0) + (o.jarabe !== 'Sin jarabe' && !x.saborizada ? EXTRA_JARABE : 0) + (o.shot ? EXTRA_SHOT : 0)
}
export function detalleDe(p: Producto, o: Opc | null) {
  if (!o) return ''
  const s = seccionDe(p.id), x = opcionesDe(p), t = s.tamanos?.[o.tam] ?? ''
  return [t, x.leche && o.leche !== 'Regular' ? `leche de ${o.leche.toLowerCase()}` : '', o.jarabe !== 'Sin jarabe' ? `jarabe de ${o.jarabe.toLowerCase()}` : '', o.shot ? 'shot extra' : ''].filter(Boolean).join(', ')
}
const claveDe = (id: string, o: Opc | null) => id + (o ? `|${o.tam}|${o.leche}|${o.jarabe}|${o.shot ? 1 : 0}` : '')

/** Pedido tal como lo ve el equipo (Figma 1261 y 1262). Los de ejemplo son inventados. */
export type EstadoEq = 'recibido' | 'preparando' | 'listo' | 'entregado' | 'cancelado'
export type PedidoEq = { id: string; para: number; pidio: number; cliente: string; donde: string; sala: boolean; items: { txt: string; precio: number }[]; nota?: string; tel: string; estado: EstadoEq; avisado?: number }
const total$ = (p: PedidoEq) => p.items.reduce((a, i) => a + i.precio, 0)
export const totalEq = total$
function semilla(): PedidoEq[] {
  const a = Math.ceil(minutosAhora() / 5) * 5, mk = (id: string, d: number, cliente: string, donde: string, sala: boolean, items: [string, number][], estado: EstadoEq, tel: string, nota?: string, avisado?: number): PedidoEq =>
    ({ id, para: a + d, pidio: a + d - 18, cliente, donde, sala, items: items.map(([txt, precio]) => ({ txt, precio })), nota, tel, estado, avisado })
  return [
    mk('NC4101', 10, 'Marta Rivas', 'A su sala, Voyager', true, [['2 americanos de 12 oz', 5.5], ['1 croissant', 3]], 'recibido', '0000 0001'),
    mk('NC4102', 50, 'Andrea Molina', 'Para llevar', false, [['1 latte de 12 oz, leche de avena', 4.75], ['2 cheesecakes', 9]], 'recibido', '0000 0000'),
    mk('NC4103', 5, 'Raúl Vega', 'Para llevar', false, [['1 cappuccino de 8 oz', 3.25], ['1 quesadilla', 2.75]], 'preparando', '0000 0002'),
    mk('NC4104', 20, 'Equipo de Iván Ríos', 'A su sala, Garage', true, [['4 lattes de 8 oz', 14], ['1 té de 8 oz', 3.75], ['3 brownies', 10.5]], 'preparando', '0000 0004', 'Un latte sin azúcar'),
    mk('NC4105', -5, 'Elena Soto', 'Para llevar', false, [['1 iced latte de 16 oz', 4.25]], 'listo', '0000 0003', undefined, a - 2)]
}

type Ctx = {
  lineas: Linea[]; n: number; total: number
  agregar: (p: Producto, o: Opc | null, cant?: number) => void
  reemplazar: (key: string, p: Producto, o: Opc, cant: number) => void
  sumar: (key: string, d: number) => void
  deshacer: { texto: string; ok: () => void } | null; limpiarAviso: () => void
  entrega: 'llevar' | 'sala'; setEntrega: (e: 'llevar' | 'sala') => void
  salaRef: string; setSalaRef: (r: string) => void
  hecho: PedidoHecho | null; confirmar: (p: PedidoHecho) => void; cancelar: () => void
  pedidos: PedidoEq[]; avanzar: (id: string) => void; cancelarEq: (id: string) => void
  agotados: string[]; setAgotados: (a: string[]) => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const usePedido = () => useContext(C)
const LS = 'nave-pedido-demo'

export function PedidoProvider({ children }: { children: ReactNode }) {
  const [lineas, setLineas] = useState<Linea[]>(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').lineas ?? [] } catch { return [] } })
  const [entrega, setEntrega] = useState<'llevar' | 'sala'>(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').entrega ?? 'llevar' } catch { return 'llevar' } })
  const [salaRef, setSalaRef] = useState(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').salaRef ?? '' } catch { return '' } })
  const [hecho, setHecho] = useState<PedidoHecho | null>(null)
  const [pedidos, setPedidos] = useState<PedidoEq[]>(semilla)
  const [agotados, setAgotadosS] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').agotados ?? [] } catch { return [] } })
  const [deshacer, setDeshacer] = useState<Ctx['deshacer']>(null)
  useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ lineas, entrega, salaRef, agotados })) } catch { /* sin almacenamiento */ } }, [lineas, entrega, salaRef, agotados])
  const agregar = useCallback((p: Producto, o: Opc | null, cant = 1) => {
    const key = claveDe(p.id, o)
    setLineas(ls => ls.some(l => l.key === key) ? ls.map(l => l.key === key ? { ...l, cant: l.cant + cant } : l)
      : [...ls, { key, id: p.id, nombre: p.nombre, unit: precioUnit(p, o), cant, detalle: detalleDe(p, o), opc: o }])
  }, [])
  const reemplazar = useCallback((key: string, p: Producto, o: Opc, cant: number) => {
    const nk = claveDe(p.id, o)
    setLineas(ls => { const sin = ls.filter(l => l.key !== key), ya = sin.find(l => l.key === nk)
      return ya ? sin.map(l => l.key === nk ? { ...l, cant: l.cant + cant } : l) : ls.map(l => l.key === key ? { key: nk, id: p.id, nombre: p.nombre, unit: precioUnit(p, o), cant, detalle: detalleDe(p, o), opc: o } : l) })
  }, [])
  const sumar = useCallback((key: string, d: number) => {
    const l = lineas.find(x => x.key === key); if (!l) return
    if (l.cant + d <= 0) {
      setLineas(ls => ls.filter(x => x.key !== key))
      setDeshacer({ texto: `Quitaste ${l.nombre}`, ok: () => { setLineas(ls => ls.some(x => x.key === key) ? ls : [...ls, l]); setDeshacer(null) } })
    } else setLineas(ls => ls.map(x => x.key === key ? { ...x, cant: x.cant + d } : x))
  }, [lineas])
  const confirmar = useCallback((p: PedidoHecho) => {
    setHecho(p); setLineas([])
    setPedidos(ps => [...ps, { id: p.ref, para: p.hora, pidio: minutosAhora(), cliente: p.nombre, donde: p.entrega === 'llevar' ? 'Para llevar' : `A su sala, ${p.sala ?? ''}`, sala: p.entrega === 'sala',
      items: p.lineas.map(l => ({ txt: `${l.cant} ${l.nombre.toLowerCase()}${l.detalle ? `, ${l.detalle}` : ''}`, precio: l.unit * l.cant })), tel: p.whatsapp, estado: 'recibido' }])
  }, [])
  const avanzar = useCallback((id: string) => setPedidos(ps => ps.map(p => p.id !== id ? p : p.estado === 'recibido' ? { ...p, estado: 'preparando' } : p.estado === 'preparando' ? { ...p, estado: 'listo', avisado: minutosAhora() } : p.estado === 'listo' ? { ...p, estado: 'entregado' } : p)), [])
  const cancelarEq = useCallback((id: string) => setPedidos(ps => ps.map(p => p.id === id && p.estado !== 'entregado' ? { ...p, estado: 'cancelado' } : p)), [])
  const cancelar = useCallback(() => { if (hecho) cancelarEq(hecho.ref) }, [hecho, cancelarEq])
  const n = lineas.reduce((a, l) => a + l.cant, 0), total = lineas.reduce((a, l) => a + l.unit * l.cant, 0)
  const v = useMemo<Ctx>(() => ({ lineas, n, total, agregar, reemplazar, sumar, deshacer, limpiarAviso: () => setDeshacer(null), entrega, setEntrega, salaRef, setSalaRef, hecho, confirmar, cancelar, pedidos, avanzar, cancelarEq, agotados, setAgotados: setAgotadosS }),
    [pedidos, avanzar, cancelarEq, agotados, lineas, n, total, agregar, reemplazar, sumar, deshacer, entrega, salaRef, hecho, confirmar, cancelar])
  return <C.Provider value={v}>{children}</C.Provider>
}
