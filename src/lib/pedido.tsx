import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SECCIONES, type Producto } from '../data/cafe'

/** Pedido de Café (Figma 1253 y 1254). Todo es demostración: confirmar no envía nada. */
export const LECHES = ['Regular', 'Avena', 'Almendra', 'Soya'], JARABES = ['Vainilla', 'Caramelo', 'Avellana']
export const EXTRA_LECHE = 0.75, EXTRA_JARABE = 0.5, EXTRA_SHOT = 0.75
// Opciones por bebida: por confirmar con la barra (nota 1256:14735).
const CON_LECHE = ['cappuccino', 'latte', 'latte-sab', 'mocha', 'choco', 'chai', 'matcha', 'frappe', 'frappe-sab', 'iced-latte', 'iced-latte-sab', 'iced-mocha']
const CON_CAFE = ['americano', 'cappuccino', 'latte', 'latte-sab', 'mocha', 'frappe', 'frappe-sab', 'iced-coffee', 'iced-latte', 'iced-latte-sab', 'iced-mocha', 'coldbrew']
const SABORIZADAS = ['latte-sab', 'frappe-sab', 'iced-latte-sab']

export type Opc = { tam: number; leche: string; jarabe: string; shot: boolean }
export type Linea = { key: string; id: string; nombre: string; unit: number; cant: number; detalle: string; opc: Opc | null }
export type PedidoHecho = { ref: string; nombre: string; whatsapp: string; entrega: 'llevar' | 'sala'; hora: number; dia: string; diaCorto: string; sala?: string; salaCod?: string; lineas: Linea[]; total: number; estado: 'recibido' | 'cancelado' }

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

type Ctx = {
  lineas: Linea[]; n: number; total: number
  agregar: (p: Producto, o: Opc | null, cant?: number) => void
  reemplazar: (key: string, p: Producto, o: Opc, cant: number) => void
  sumar: (key: string, d: number) => void
  deshacer: { texto: string; ok: () => void } | null; limpiarAviso: () => void
  entrega: 'llevar' | 'sala'; setEntrega: (e: 'llevar' | 'sala') => void
  salaRef: string; setSalaRef: (r: string) => void
  hecho: PedidoHecho | null; confirmar: (p: PedidoHecho) => void; cancelar: () => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const usePedido = () => useContext(C)
const LS = 'nave-pedido-demo'

export function PedidoProvider({ children }: { children: ReactNode }) {
  const [lineas, setLineas] = useState<Linea[]>(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').lineas ?? [] } catch { return [] } })
  const [entrega, setEntrega] = useState<'llevar' | 'sala'>(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').entrega ?? 'llevar' } catch { return 'llevar' } })
  const [salaRef, setSalaRef] = useState(() => { try { return JSON.parse(localStorage.getItem(LS) ?? '{}').salaRef ?? '' } catch { return '' } })
  const [hecho, setHecho] = useState<PedidoHecho | null>(null)
  const [deshacer, setDeshacer] = useState<Ctx['deshacer']>(null)
  useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ lineas, entrega, salaRef })) } catch { /* sin almacenamiento */ } }, [lineas, entrega, salaRef])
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
  const confirmar = useCallback((p: PedidoHecho) => { setHecho(p); setLineas([]) }, [])
  const cancelar = useCallback(() => setHecho(h => h && { ...h, estado: 'cancelado' }), [])
  const n = lineas.reduce((a, l) => a + l.cant, 0), total = lineas.reduce((a, l) => a + l.unit * l.cant, 0)
  const v = useMemo<Ctx>(() => ({ lineas, n, total, agregar, reemplazar, sumar, deshacer, limpiarAviso: () => setDeshacer(null), entrega, setEntrega, salaRef, setSalaRef, hecho, confirmar, cancelar }),
    [lineas, n, total, agregar, reemplazar, sumar, deshacer, entrega, salaRef, hecho, confirmar, cancelar])
  return <C.Provider value={v}>{children}</C.Provider>
}
