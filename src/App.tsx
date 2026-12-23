import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AppProvider } from './lib/store'
import { PedidoProvider } from './lib/pedido'
import CafePedido from './pages/CafePedido'
import CafeListo from './pages/CafeListo'
import { DemoBanner } from './components/DemoBanner'
import Inicio from './pages/Inicio'
import Salas from './pages/Salas'
import SalaDetalle from './pages/SalaDetalle'
import Listo from './pages/Listo'
import Cafe from './pages/Cafe'
import EnlaceChat from './pages/EnlaceChat'
import MiReserva from './pages/MiReserva'
import { PanelLayout, Calendario, Bloqueos } from './admin/Panel'
import { Reservas, SalasAdmin, Equipo, HostHoy, Mas } from './admin/Paginas'
import { Casos, CafeAdmin } from './admin/Operacion'
import { Pedidos } from './admin/Pedidos'

const Arriba = () => { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0) }, [pathname]); return null }
const Publica = ({ children }: { children: React.ReactNode }) => <><DemoBanner />{children}</>
void lazy; void Suspense

export default function App() {
  return (
    <AppProvider><PedidoProvider><BrowserRouter><Arriba />
      <Routes>
        <Route path="/" element={<Publica><Inicio /></Publica>} />
        <Route path="/cafe" element={<Publica><Cafe /></Publica>} /><Route path="/cafe/pedido" element={<Publica><CafePedido /></Publica>} /><Route path="/cafe/pedido/listo" element={<Publica><CafeListo /></Publica>} />
        <Route path="/salas" element={<Publica><Salas /></Publica>} />
        <Route path="/sala/:id" element={<Publica><SalaDetalle /></Publica>} />
        <Route path="/confirmar" element={<Publica><EnlaceChat /></Publica>} />
        <Route path="/reserva/:ref" element={<Publica><MiReserva /></Publica>} />
        <Route path="/listo" element={<Publica><Listo /></Publica>} />
        <Route path="/admin" element={<PanelLayout rol="Admin" />}><Route index element={<Calendario />} /><Route path="reservas" element={<Reservas />} /><Route path="casos" element={<Casos quien="Ana Rey" />} /><Route path="pedidos" element={<Pedidos />} /><Route path="cafe" element={<CafeAdmin />} /><Route path="bloqueos" element={<Bloqueos />} /><Route path="salas" element={<SalasAdmin />} /><Route path="equipo" element={<Equipo />} /><Route path="mas" element={<Mas />} /></Route>
        <Route path="/host" element={<PanelLayout rol="Host" />}><Route index element={<HostHoy />} /><Route path="calendario" element={<Calendario />} /><Route path="casos" element={<Casos quien="Leo Cruz" />} /><Route path="pedidos" element={<Pedidos />} /><Route path="bloqueos" element={<Bloqueos />} /></Route>
        <Route path="*" element={<Publica><Inicio /></Publica>} />
      </Routes></BrowserRouter></PedidoProvider></AppProvider>
  )
}
