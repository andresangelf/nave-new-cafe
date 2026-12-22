import { NEGOCIO } from '../data/salas'
function ics(ref: string, f: string, desde: number, horas: number, sala: string) {
  const d = f.replace(/-/g, ''), t = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//NAVE Café//Demo//ES\r\nBEGIN:VEVENT\r\nUID:${ref}@nave-demo\r\nDTSTART:${d}T${t(desde)}\r\nDTEND:${d}T${t(desde + horas * 60)}\r\nSUMMARY:Sala ${sala} · NAVE Café (demostración)\r\nLOCATION:${NEGOCIO.direccion}\r\nEND:VEVENT\r\nEND:VCALENDAR`
}
export const bajarIcs = (ref: string, f: string, desde: number, horas: number, sala: string) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(ref, f, desde, horas, sala)], { type: 'text/calendar' })); a.download = `NAVE-${ref}.ics`; a.click()
}
