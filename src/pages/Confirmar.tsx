import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, Timer } from 'lucide-react'
import { Encabezado, Pie } from '../components/Chrome'
import { Texto } from '../components/Campos'
import { Cargando, Sk } from '../components/Skeleton'
import { SALAS } from '../data/salas'
import { useApp } from '../lib/store'
import { refReserva, type Reserva } from '../lib/demo'
import { fromIso, hora, largo } from '../lib/fechas'
import { base, descuentoEsi, final, money } from '../lib/precios'
import { useCarga } from '../hooks/useCarga'

export default function Confirmar({ chat = false }: { chat?: boolean }) {
  const { sala: id, busqueda: b, datos, setDatos, agregarReserva, setUltima } = useApp(); const nav = useNavigate()
  const sala = SALAS.find(s => s.id === id)
  const [seg, setSeg] = useState(10 * 60), [err, setErr] = useState<Record<string, string>>({}), [enviando, setEnviando] = useState(false)
  const [fac, setFac] = useState({ empresa: '', nrc: '', correo: '', tel: '' })
  const cargando = useCarga(550)
  useEffect(() => { const t = setInterval(() => setSeg(s => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [])
  if (!sala || !b.fecha) return <Navigate to="/" replace />
  const esi = datos.esi, bruto = base(sala, b.horas), total = final(sala, b.horas, esi)
  const montajes = sala.id === 'hangar' ? ['Auditorio', 'Escuela', 'Cóctel'] : ['Reunión', 'Escuela', 'Auditorio']
  const montaje = montajes.includes(datos.montaje) ? datos.montaje : montajes[0]
  const personas = Math.min(b.personas, sala.personas)
  const validar = () => {
    const e: Record<string, string> = {}
    if (datos.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre.'
    if (datos.whatsapp.replace(/\D/g, '').length < 8) e.whatsapp = 'Revisa tu número de WhatsApp.'
    if (!/^\S+@\S+\.\S+$/.test(datos.correo)) e.correo = 'Revisa tu correo.'
    if (datos.factura) { if (!fac.empresa.trim()) e.empresa = 'Falta el nombre de la empresa.'; if (!fac.nrc.trim()) e.nrc = 'Falta el NRC.'; if (!/^\S+@\S+\.\S+$/.test(fac.correo || datos.correo)) e.fcorreo = 'Revisa el correo.'; if ((fac.tel || datos.whatsapp).replace(/\D/g, '').length < 8) e.ftel = 'Revisa el teléfono.' }
    setErr(e); return !Object.keys(e).length
  }
  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault(); if (!validar() || seg === 0) return
    setEnviando(true)
    const reserva: Reserva = { id: crypto.randomUUID(), sala: sala.id, fecha: b.fecha, desde: b.desde, horas: b.horas, nombre: datos.nombre, personas, estado: 'pendiente', esi, origen: chat ? 'chat' : undefined }
    setTimeout(() => { const ref = refReserva(); agregarReserva(reserva); setUltima({ ref, reserva, datos: { ...datos, montaje } }); nav(datos.barra ? `/cafe?sala=${ref}` : '/listo') }, 700)
  }
  return (
    <>
      <Encabezado reserva />
      <main className="contenedor confirmar">
        <Link to={`/sala/${sala.id}`} className="volver"><ArrowLeft size={18} /> Cambiar sala u hora</Link>
        <h1 className="titulo-40">Confirma tu reserva</h1>
        {chat && <p className="suave conf-chat">Seguimos donde quedaste en el chat: {sala.nombre}, {largo(fromIso(b.fecha)).toLowerCase()}, de {hora(b.desde)} a {hora(b.desde + b.horas * 60)}</p>}
        <div className="conf-grid">
          <form onSubmit={enviar} noValidate>
            {cargando ? <Cargando>{[0, 1, 2].map(i => <Sk key={i} h={56} style={{ marginBottom: 24 }} />)}</Cargando> : (<>
              <h2 className="h-m">Tus datos</h2>
              <Texto etiqueta="Nombre" value={datos.nombre} error={err.nombre} autoComplete="name" onChange={e => setDatos({ ...datos, nombre: e.target.value })} />
              <div className="dos"><Texto etiqueta="WhatsApp" inputMode="tel" autoComplete="tel" value={datos.whatsapp} error={err.whatsapp} onChange={e => setDatos({ ...datos, whatsapp: e.target.value })} />
                <Texto etiqueta="Correo" type="email" autoComplete="email" value={datos.correo} error={err.correo} onChange={e => setDatos({ ...datos, correo: e.target.value })} /></div>
              <h2 className="h-m" style={{ marginTop: 40 }}>¿Cómo armamos la sala? <small className="suave">Opcional</small></h2>
              <div className="tres" role="radiogroup">{montajes.map(m => <label key={m} className={`radio ${montaje === m ? 'on' : ''}`}><input type="radio" name="montaje" checked={montaje === m} onChange={() => setDatos({ ...datos, montaje: m })} />{m}</label>)}</div>
              <label className="check"><input type="checkbox" checked={datos.barra} onChange={e => setDatos({ ...datos, barra: e.target.checked })} />Quiero pedir algo de la barra</label>
              <label className="check"><input type="checkbox" checked={datos.factura} onChange={e => { setDatos({ ...datos, factura: e.target.checked }); if (e.target.checked) setFac(f => ({ ...f, correo: f.correo || datos.correo, tel: f.tel || datos.whatsapp })) }} />Necesito factura a nombre de mi empresa</label>
              {datos.factura && <div className="dos fac"><Texto etiqueta="Nombre de la empresa" value={fac.empresa} error={err.empresa} onChange={e => setFac({ ...fac, empresa: e.target.value })} /><Texto etiqueta="NRC" value={fac.nrc} error={err.nrc} onChange={e => setFac({ ...fac, nrc: e.target.value })} />
                <Texto etiqueta="Correo" type="email" value={fac.correo} error={err.fcorreo} onChange={e => setFac({ ...fac, correo: e.target.value })} /><Texto etiqueta="Teléfono" inputMode="tel" value={fac.tel} error={err.ftel} onChange={e => setFac({ ...fac, tel: e.target.value })} /></div>}
              <label className="check"><input type="checkbox" checked={datos.esi} onChange={e => setDatos({ ...datos, esi: e.target.checked })} />Soy estudiante de ESI, 10% de descuento</label>
              <h2 className="h-m" style={{ marginTop: 40 }}>Antes de confirmar</h2>
              <p className="suave">{esi ? 'Muestra tu carné de ESI al llegar. Cancelar no tiene costo y pagas en persona, antes de entrar.' : 'Cancelar no tiene costo. Pagas en persona, antes de entrar.'}</p></>)}
          </form>
          <aside className="resumen">
            <p className="resumen-timer"><Timer size={16} /> {seg > 0 ? <>Apartada para ti por {Math.floor(seg / 60)}:{String(seg % 60).padStart(2, '0')}</> : 'Se acabó el tiempo. Vuelve a elegir la hora.'}</p>
            <img src={sala.fotos[0]} alt={`Sala ${sala.nombre}`} />
            <p className="eyebrow ambar">{sala.codigo}</p><h2 className="mono sala-t grande">{sala.nombre.toUpperCase()}</h2>
            <p className="mono ambar hora-res">{hora(b.desde, false)}<small> {b.desde < 720 ? 'a. m.' : 'p. m.'}</small> <small>a</small> {hora(b.desde + b.horas * 60, false)}<small> {b.desde + b.horas * 60 < 720 ? 'a. m.' : 'p. m.'}</small></p>
            <dl className="res-datos"><div><dt>Día</dt><dd>{largo(fromIso(b.fecha))}</dd></div><div><dt>Personas</dt><dd>{personas}</dd></div>
              {esi && <><div><dt>{b.horas === 1 ? '1 hora' : `${b.horas} horas`}</dt><dd>{money(bruto)}</dd></div><div><dt>Descuento de ESI</dt><dd>−{money(descuentoEsi(bruto))}</dd></div></>}
              <div className="res-total"><dt>Total</dt><dd>{money(total)}</dd></div></dl>
            <button className="btn grande-btn" disabled={seg === 0 || enviando} onClick={enviar}>{enviando ? 'Confirmando…' : 'Confirmar reserva'}</button>
            <p className="centro on-dark-m">{esi ? 'Muestra tu carné y pagas en el local.' : 'Pagas en el local.'}</p>
            <p className="centro demo-nota">Demostración: no se aparta ninguna sala.</p>
          </aside>
        </div>
      </main>
      <Pie />
    </>
  )
}
