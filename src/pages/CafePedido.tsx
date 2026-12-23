import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { Encabezado, Pie } from '../components/Chrome'
import { usd } from '../data/cafe'
import { SALAS } from '../data/salas'
import { usePedido } from '../lib/pedido'
import { useApp } from '../lib/store'
import { addDays } from 'date-fns'
import { APERTURA, cierre, cerrado, corto, fromIso, hora, hoy, largo, minutosAhora } from '../lib/fechas'

/** Confirmar pedido (Figma 1254:11701 y 1254:12016). Demostración: no se envía nada. */
export default function CafePedido() {
  const nav = useNavigate(), { lineas, total, entrega, setEntrega, salaRef, setSalaRef, confirmar } = usePedido(), { ultima } = useApp()
  const ahora = minutosAhora(), hoy0 = hoy(), abierto = !cerrado(hoy0) && ahora >= APERTURA && ahora < cierre(hoy0) - 15
  const esHoy = abierto || (!cerrado(hoy0) && ahora < APERTURA), d0 = esHoy ? hoy0 : addDays(hoy0, 1)
  const [cuando, setCuando] = useState<'pronto' | 'hora'>(abierto ? 'pronto' : 'hora')
  const horas = useMemo(() => { const out: number[] = [], ini = abierto ? Math.ceil((ahora + 15) / 30) * 30 : APERTURA; for (let m = ini; m <= cierre(d0) - 15; m += 30) out.push(m); return out }, [abierto, ahora, d0])
  const [hSel, setHSel] = useState(horas[0] ?? APERTURA), [nombre, setNombre] = useState(''), [wa, setWa] = useState(''), [nota, setNota] = useState('')
  const [fact, setFact] = useState(false), [f, setF] = useState({ nrc: '', correo: '', tel: '', nom: '' }), [err, setErr] = useState<Record<string, string>>({})
  const [cod, setCod] = useState(salaRef), [sala2, setSala2] = useState<'inicio' | 'otra'>('inicio'), [hOtra, setHOtra] = useState(0)
  const res = entrega === 'sala' && ultima && cod.trim().toUpperCase() === ultima.ref ? ultima.reserva : null
  const sala = res ? SALAS.find(s => s.id === res.sala)! : null
  const hOtras = res ? Array.from({ length: res.horas * 2 }, (_, i) => res.desde + i * 30) : []
  const horaFinal = entrega === 'llevar' ? (cuando === 'pronto' ? Math.ceil((ahora + 15) / 30) * 30 : hSel) : sala2 === 'inicio' ? (res?.desde ?? 0) : (hOtra || hOtras[1] || 0)
  if (lineas.length === 0) return (<><Encabezado /><main className="fondo-claro cf-conf"><div className="contenedor"><h1 className="titulo-64">Tu pedido está vacío</h1><p className="suave">Agrega algo del menú para continuar.</p><Link className="btn" to="/cafe">Ver el menú</Link></div></main><Pie /></>)
  const fd = entrega === 'sala' && res ? fromIso(res.fecha) : d0, dia = largo(fd)
  const enviar = () => {
    const e: Record<string, string> = {}
    if (nombre.trim().length < 2) e.nombre = 'Escribe tu nombre.'
    if (wa.replace(/\D/g, '').length < 8) e.wa = 'Escribe un WhatsApp válido.'
    if (entrega === 'sala' && !res) e.cod = 'No encontramos esa reserva. En esta demostración solo sirve la que acabas de hacer.'
    if (fact) { if (!f.nrc.trim()) e.nrc = 'Falta el NRC.'; if (!/.+@.+\..+/.test(f.correo)) e.correo = 'Escribe un correo válido.'; if (f.tel.replace(/\D/g, '').length < 8) e.tel = 'Falta el teléfono.'; if (!f.nom.trim()) e.nom = 'Falta el nombre de la empresa.' }
    setErr(e); if (Object.keys(e).length) return
    confirmar({ ref: 'NC' + String(Math.floor(1000 + Math.random() * 9000)), nombre: nombre.trim(), whatsapp: wa, entrega, hora: horaFinal, dia, sala: sala?.nombre, salaCod: sala?.codigo, lineas, total, estado: 'recibido', diaCorto: corto(fd) })
    nav('/cafe/pedido/listo')
  }
  const opcion = (on: boolean, t: string, ch: () => void, name: string) => <label className={`radio ${on ? 'on' : ''}`}><input type="radio" name={name} checked={on} onChange={ch} />{t}</label>
  const campo = (et: string, v: string, set: (s: string) => void, k: string, tipo = 'text') => <label className="campo"><span>{et}</span><input className={err[k] ? 'err' : ''} type={tipo} value={v} onChange={e => set(e.target.value)} aria-invalid={!!err[k]} />{err[k] && <em className="campo-err">{err[k]}</em>}</label>
  return (
    <>
      <Encabezado />
      <main className="fondo-claro cf-conf"><div className="contenedor">
        <Link to="/cafe" className="enlace cf-volver"><ArrowLeft size={18} /> Cambiar pedido</Link>
        <h1 className="titulo-64">Confirma tu pedido</h1>
        <div className="cf-conf-grid">
          <div className="cf-form">
            <h2>¿Dónde lo quieres?</h2>
            <div className="dos">{opcion(entrega === 'llevar', 'Para llevar', () => setEntrega('llevar'), 'ent')}{opcion(entrega === 'sala', 'A mi sala', () => setEntrega('sala'), 'ent')}</div>
            {entrega === 'llevar' ? (<>
              <h2>¿Cuándo pasas?</h2>
              <div className="dos">{abierto && opcion(cuando === 'pronto', 'Lo antes posible', () => setCuando('pronto'), 'cuando')}{opcion(cuando === 'hora', 'A una hora', () => setCuando('hora'), 'cuando')}</div>
              {cuando === 'hora' && <label className="campo"><span>{esHoy ? 'Hoy, a las' : 'Hoy el café ya cerró. Mañana, a las'}</span><span className="sel"><select value={hSel} onChange={e => setHSel(+e.target.value)}>{(horas.length ? horas : [APERTURA]).map(m => <option key={m} value={m}>{hora(m)}</option>)}</select></span></label>}
            </>) : (<>
              {campo('Código de tu reserva', cod, v => { setCod(v); setSalaRef(v) }, 'cod')}
              {res && sala && <p className="cf-ok"><Check size={18} /> {sala.nombre}, {largo(fromIso(res.fecha)).toLowerCase()}, de {hora(res.desde)} a {hora(res.desde + res.horas * 60)}</p>}
              {res && <><h2>¿Cuándo te lo llevamos?</h2><div className="dos">{opcion(sala2 === 'inicio', `Al empezar, ${hora(res.desde)}`, () => setSala2('inicio'), 'cs')}{opcion(sala2 === 'otra', 'A otra hora', () => setSala2('otra'), 'cs')}</div>
                {sala2 === 'otra' && <label className="campo"><span>A las</span><span className="sel"><select value={hOtra || hOtras[1]} onChange={e => setHOtra(+e.target.value)}>{hOtras.slice(1).map(m => <option key={m} value={m}>{hora(m)}</option>)}</select></span></label>}</>}
            </>)}
            <h2>Tus datos</h2>
            <div className="dos">{campo('Nombre', nombre, setNombre, 'nombre')}{campo('WhatsApp', wa, setWa, 'wa', 'tel')}</div>
            <label className="campo"><span>Nota para la barra, opcional</span><input value={nota} onChange={e => setNota(e.target.value)} placeholder="Por ejemplo, sin azúcar" /></label>
            <label className={`check-caja ${fact ? 'on' : ''}`}><input type="checkbox" checked={fact} onChange={e => { setFact(e.target.checked); if (e.target.checked) setF(x => ({ ...x, tel: x.tel || wa })) }} /><Check />Necesito factura a nombre de mi empresa</label>
            {fact && <div className="dos">{campo('NRC', f.nrc, v => setF({ ...f, nrc: v }), 'nrc')}{campo('Nombre de la empresa', f.nom, v => setF({ ...f, nom: v }), 'nom')}{campo('Correo', f.correo, v => setF({ ...f, correo: v }), 'correo', 'email')}{campo('Teléfono', f.tel, v => setF({ ...f, tel: v }), 'tel', 'tel')}</div>}
            <h2>Antes de confirmar</h2>
            <p className="suave">{entrega === 'llevar' ? 'Lo pagas en la barra, al recogerlo. Puedes cancelarlo sin costo antes de que lo preparemos.' : 'Lo pagas en el local, junto con la sala. Puedes cambiarlo o cancelarlo sin costo.'}</p>
            <p className="suave chico-t">Esto es una demostración: no se envía ningún pedido ni mensaje.</p>
          </div>
          <aside className="resumen cf-res">
            <img src="/cafe/postres.jpg" alt="" />
            <p className="eyebrow">{entrega === 'llevar' ? 'Tu pedido' : sala?.codigo ?? 'Tu pedido'}</p>
            <h3 className="mono">{entrega === 'llevar' ? 'PARA LLEVAR' : (sala?.nombre ?? 'A MI SALA').toUpperCase()}</h3>
            <p className="cf-hora mono ambar">{horaFinal ? hora(horaFinal, false) : '--:--'} <small>{horaFinal ? (horaFinal < 720 ? 'a. m.' : 'p. m.') : ''}</small></p>
            <div className="cf-linea-p" />
            <p className="muted">{entrega === 'llevar' ? (esHoy ? `Hoy, ${largo(d0).toLowerCase()}` : `Mañana, ${largo(d0).toLowerCase()}`) : dia}</p>
            {lineas.map(l => <div className="cf-res-l" key={l.key}><span>{l.cant} {l.nombre}{l.detalle && <small>{l.detalle}</small>}</span><b>{usd(l.unit * l.cant)}</b></div>)}
            <div className="cf-res-t"><span className="muted">Total</span><b>{usd(total)}</b></div>
            <button className="btn grande-btn cf-res-btn" onClick={enviar}>Confirmar pedido</button>
            <p className="muted chico-t cf-res-nota">{entrega === 'llevar' ? 'Pagas en la barra, al recogerlo.' : 'Pagas en el local, junto con la sala.'}</p>
          </aside>
        </div>
      </div>
      <div className="cf-barra-m show-m"><div><b>{usd(total)}</b><small>{entrega === 'llevar' ? 'En la barra' : 'Con la sala'}</small></div><button className="btn" onClick={enviar}>Confirmar</button></div></main>
      <Pie />
    </>
  )
}
