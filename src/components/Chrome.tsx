import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { NEGOCIO } from '../data/salas'
import { useTema } from '../hooks/useTema'

export const Logo = ({ extra }: { extra?: string }) => (
  <Link to="/" className="logo" aria-label="NAVE Café, inicio">
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden><circle cx="13" cy="13" r="10.5" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M7 16 L13 6 L19 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
    <span className="logo-nave">NAVE</span><span className="logo-cafe">Café</span>
    {extra && <span className="logo-extra eyebrow">{extra}</span>}
  </Link>
)

export const BotonTema = () => {
  const { tema, alternar } = useTema()
  return <button className="icono" onClick={alternar} aria-label={tema === 'claro' ? 'Activar modo oscuro' : 'Activar modo claro'}>{tema === 'claro' ? <Moon size={22} /> : <Sun size={22} />}</button>
}
const wa = `https://wa.me/${NEGOCIO.telefono.replace(/\D/g, '')}`

export function Encabezado({ reserva = false }: { reserva?: boolean }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <header className="enc">
      <div className="contenedor enc-fila">
        <Logo />
        <nav className="enc-nav" aria-label="Principal">
          {!reserva && <><a href="/#salas">Salas</a><a href="https://nave.company" target="_blank" rel="noreferrer">Café</a><a href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a></>}
          {reserva && <a href={wa} target="_blank" rel="noreferrer">¿Dudas?</a>}
          <BotonTema />
          <a className="btn-borde" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
        </nav>
        <span className="enc-tema-m"><BotonTema /></span>
        <button className="icono enc-menu" aria-label="Menú" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>{abierto ? <X size={24} /> : <Menu size={24} />}</button>
      </div>
      {abierto && (
        <div className="menu-movil">
          <a href="/#salas" onClick={() => setAbierto(false)}>Salas</a>
          <a href="https://nave.company" target="_blank" rel="noreferrer">Café</a>
          <a href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><BotonTema /><a className="btn-borde" href={wa}>WhatsApp</a></div>
        </div>
      )}
    </header>
  )
}

export const Pie = () => (
  <footer className="pie">
    <div className="contenedor pie-grid">
      <Logo />
      <div><p className="pie-t">Dirección</p><p>#242, Pasaje Los Pinos, Colonia Escalón</p><p>Parqueo interno</p><a href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Ver en el mapa</a></div>
      <div><p className="pie-t">Horario</p><p>Lunes a sábado, 7:00 a. m. a 7:00 p. m.</p><p>Domingo, 7:00 a. m. a 6:00 p. m.</p></div>
      <div><p className="pie-t">Llamadas y WhatsApp</p><a href={wa}>2501 5032</a></div>
    </div>
  </footer>
)
