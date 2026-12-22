// Datos vigentes (22 dic 2026). Fuente: web-reservas/datos_vigentes_salas.md. Sin conexión al sitio real.
export type Sala = {
  id: string; codigo: string; nombre: string; personas: number; precioHora: number
  duraciones: number[]; fotos: string[]; nota?: string
}
const f = (n: string, ...x: string[]) => x.map(s => `/salas/${n}_${s}.jpg`)
export const SALAS: Sala[] = [
  { id: 'eagle', codigo: 'CTL 1', nombre: 'Eagle', personas: 10, precioHora: 25, duraciones: [1, 2, 3, 4, 8], fotos: ['/salas/Eagle_web_1_ficha_10_personas.jpg'], nota: 'Ficha provisional: aún sin fotos.' },
  { id: 'voyager', codigo: 'CTL 5', nombre: 'Voyager', personas: 10, precioHora: 20, duraciones: [1, 2, 3, 4, 8], fotos: f('Voyager', 'web_1_portada_editada', 'web_2_editada', 'web_3_detalle_editada') },
  { id: 'atlantis', codigo: 'CTL 4', nombre: 'Atlantis', personas: 6, precioHora: 15, duraciones: [1, 2, 3, 4, 8], fotos: f('Atlantis', 'web_1_portada_editada', 'web_2_editada', 'web_3_detalle_editada') },
  { id: 'artemis', codigo: 'CTL 3', nombre: 'Artemis', personas: 6, precioHora: 15, duraciones: [1, 2, 3, 4, 8], fotos: f('Artemis', 'web_1_portada_editada', 'web_2_editada', 'web_3_detalle_editada') },
  { id: 'founders', codigo: 'CTL 2', nombre: 'Founders Room', personas: 6, precioHora: 15, duraciones: [1, 2, 3, 4, 8], fotos: f('Founders', 'web_1_portada_editada', 'web_2_editada', 'web_3_detalle_editada') },
  { id: 'garage', codigo: 'GAR', nombre: 'Garage', personas: 10, precioHora: 30, duraciones: [1, 2, 3, 4], fotos: f('Garage', 'web_1_portada_editada', 'web_2_editada', 'web_3_detalle_editada') },
  { id: 'hangar', codigo: 'HNG', nombre: 'Hangar', personas: 70, precioHora: 60, duraciones: [2, 4, 8], fotos: ['/salas/Hangar_web_1_portada.jpg', '/salas/Hangar_web_2.jpg', '/salas/Hangar_web_3_detalle.jpg'] },
]
export const NEGOCIO = {
  direccion: '#242, Pasaje Los Pinos, Colonia Escalón · Parqueo interno',
  mapa: 'https://maps.app.goo.gl/JiZHCxaq1mMkyEXA6',
  telefono: '+503 2501 5032',
  horario: { lunesSabado: '7:00 a. m. a 7:00 p. m.', domingo: '7:00 a. m. a 6:00 p. m.' },
  cerrado: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'],
  politica: 'Cancelar no tiene costo. Pagás en persona, antes de entrar.',
}
