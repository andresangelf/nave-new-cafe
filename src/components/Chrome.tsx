import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, MessageCircle, Moon, Sun, X } from 'lucide-react'
import { NEGOCIO } from '../data/salas'
import { useTema } from '../hooks/useTema'
import { LOGO_PATHS, LOGO_VIEWBOX } from './logoPaths'
import { useApp } from '../lib/store'
import { fromIso, hora, largo } from '../lib/fechas'
import { SALAS } from '../data/salas'

export const Logo = ({ extra }: { extra?: string }) => (
  <Link to="/" className="logo" aria-label="NAVE Café, inicio">
    <svg width="167" height="22" viewBox={LOGO_VIEWBOX} role="img" aria-hidden dangerouslySetInnerHTML={{ __html: LOGO_PATHS }} />
    {extra && <span className="logo-extra eyebrow">{extra}</span>}
  </Link>
)

export const BotonTema = () => {
  const { tema, alternar } = useTema()
  return <button className="icono" onClick={alternar} aria-label={tema === 'claro' ? 'Activar modo oscuro' : 'Activar modo claro'}>{tema === 'claro' ? <Moon size={22} /> : <Sun size={22} />}</button>
}
const wa = `https://wa.me/${NEGOCIO.telefono.replace(/\D/g, '')}`
/** Del sitio al chat (Figma 1243:8509): el mensaje cambia según lo que la persona ya eligió. */
function useWa() {
  const { pathname } = useLocation(), { sala: id, busqueda: b } = useApp()
  const sala = SALAS.find(s => s.id === id)
  const eligio = !!sala && b.fecha && /^\/(sala|confirmar)/.test(pathname)
  const texto = eligio
    ? `Hola, estoy viendo ${sala!.nombre} para el ${largo(fromIso(b.fecha)).toLowerCase()}, de ${hora(b.desde)} a ${hora(b.desde + b.horas * 60)}, para ${b.personas} ${b.personas === 1 ? 'persona' : 'personas'}. Tengo una duda:`
    : 'Hola, quiero reservar una sala en NAVE Café.'
  return `${wa}?text=${encodeURIComponent(texto)}`
}

export function Encabezado({ reserva = false }: { reserva?: boolean }) {
  const [abierto, setAbierto] = useState(false), wa = useWa()
  const { tema, alternar } = useTema()
  return (
    <header className="enc">
      <div className="contenedor enc-fila">
        <Logo />
        <nav className="enc-nav" aria-label="Principal">
          {!reserva && <><a href="/#salas">Salas</a><NavLink to="/cafe">Café</NavLink><a href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a></>}
          {reserva && <a href={wa} target="_blank" rel="noreferrer">¿Dudas?</a>}
          <BotonTema />
          <a className="btn-borde" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
        </nav>
        <span className="enc-tema-m"><BotonTema /></span>
        <button className="icono enc-menu" aria-label="Menú" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>{abierto ? <X size={24} /> : <Menu size={24} />}</button>
      </div>
      {abierto && (
        <div className="menu-movil" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="menu-cab"><Logo /><span className="menu-cab-acc"><a className="icono" href={wa} target="_blank" rel="noreferrer" aria-label="Escribinos por WhatsApp"><MessageCircle size={22} /></a>
            <button className="icono" aria-label="Cerrar menú" onClick={() => setAbierto(false)}><X size={24} /></button></span></div>
          <nav className="menu-links">
            <a href="/#salas" onClick={() => setAbierto(false)}>Salas</a>
            <Link to="/cafe" onClick={() => setAbierto(false)}>Café</Link>
            <a href={NEGOCIO.mapa} target="_blank" rel="noreferrer">Cómo llegar</a>
            <button className="menu-tema" onClick={alternar}>{tema === 'claro' ? <Moon size={22} /> : <Sun size={22} />}{tema === 'claro' ? 'Modo oscuro' : 'Modo claro'}</button>
          </nav>
          <a className="btn-borde menu-wa" href={wa} target="_blank" rel="noreferrer">Escribinos por WhatsApp</a>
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
