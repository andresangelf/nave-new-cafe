import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { SALAS } from '../data/salas'
import { propuestaInicial } from './fechas'
import type { Bloqueo, Reserva } from './demo'
import { CASOS, type Caso } from '../data/casos'

export type Busqueda = { personas: number; fecha: string; desde: number; horas: number }
export type Datos = { nombre: string; whatsapp: string; correo: string; montaje: string; barra: boolean; factura: boolean; esi: boolean }
type Ctx = {
  busqueda: Busqueda; setBusqueda: (b: Busqueda) => void
  sala: string | null; setSala: (s: string | null) => void
  datos: Datos; setDatos: (d: Datos) => void
  reservas: Reserva[]; agregarReserva: (r: Reserva) => void
  ultima: { ref: string; reserva: Reserva; datos: Datos; cancelada?: boolean } | null; setUltima: (u: Ctx['ultima']) => void
  cambiarReserva: (id: string, p: Partial<Reserva>) => void; cancelarReserva: (id: string) => void
  estados: Record<string, string>; marcar: (id: string, e: string) => void
  casos: Caso[]; actualizarCaso: (id: string, p: Partial<Caso>) => void
  extras: Record<string, number>; extender: (id: string, horas: number) => void
  bloqueos: Bloqueo[]; agregarBloqueo: (b: Bloqueo) => void; quitarBloqueo: (id: string) => void
}
const C = createContext<Ctx>(null as never)
export const useApp = () => useContext(C)

const hoyIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function AppProvider({ children }: { children: ReactNode }) {
  const [busqueda, setBusqueda] = useState<Busqueda>(() => ({ personas: 6, horas: 2, ...propuestaInicial() }))
  const [sala, setSala] = useState<string | null>(null)
  const [datos, setDatos] = useState<Datos>({ nombre: '', whatsapp: '', correo: '', montaje: 'Reunión', barra: false, factura: false, esi: false })
  const [reservas, setReservas] = useState<Reserva[]>([])
  const [estados, setEstados] = useState<Record<string, string>>({})
  const [ultima, setUltima] = useState<Ctx['ultima']>(null)
  const [casos, setCasos] = useState<Caso[]>(CASOS)
  const [extras, setExtras] = useState<Record<string, number>>({})

  const [bloqueos, setBloqueos] = useState<Bloqueo[]>([
    { id: 'b1', salas: ['atlantis'], fecha: hoyIso(), hasta: hoyIso(), desde: 13 * 60 + 30, hastaMin: 15 * 60 + 30, motivo: 'Mantenimiento', por: 'Admin' },
    { id: 'b3', salas: SALAS.map(x => x.id), fecha: '2026-12-24', hasta: '2026-12-25', motivo: 'Feriado', por: 'Admin' },
    { id: 'b4', salas: SALAS.map(x => x.id), fecha: '2026-12-31', hasta: '2027-01-01', motivo: 'Feriado', por: 'Admin' },
    { id: 'b2', salas: ['hangar'], fecha: hoyIso(), hasta: hoyIso(), motivo: 'Evento privado', por: 'Admin' },
  ])
  const v = useMemo<Ctx>(() => ({
    busqueda, setBusqueda, sala, setSala, datos, setDatos, reservas, ultima, setUltima, bloqueos,
    casos, actualizarCaso: (id, p) => setCasos(x => x.map(c => c.id === id ? { ...c, ...p } : c)),
    extras, extender: (id, h) => setExtras(x => ({ ...x, [id]: (x[id] ?? 0) + h })),
    estados, marcar: (id, e) => setEstados(x => ({ ...x, [id]: e })),
    agregarReserva: r => setReservas(x => [...x, r]),
    // La hora anterior se suelta solo al guardar: el cambio reemplaza la reserva en un solo paso.
    cambiarReserva: (id, p) => { setReservas(x => x.map(r => r.id === id ? { ...r, ...p } : r)); setUltima(u => u && u.reserva.id === id ? { ...u, reserva: { ...u.reserva, ...p } } : u) },
    cancelarReserva: id => { setReservas(x => x.filter(r => r.id !== id)); setUltima(u => u && u.reserva.id === id ? { ...u, cancelada: true } : u) },
    agregarBloqueo: b => setBloqueos(x => [b, ...x]),
    quitarBloqueo: id => setBloqueos(x => x.filter(b => b.id !== id)),
  }), [busqueda, sala, datos, reservas, ultima, bloqueos, estados, casos, extras])
  return <C.Provider value={v}>{children}</C.Provider>
}
