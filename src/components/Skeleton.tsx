import type { CSSProperties } from 'react'
import '../styles/skeleton.css'

type P = { w?: number | string; h?: number | string; pill?: boolean; className?: string; style?: CSSProperties }
export const Sk = ({ w, h, pill, className = '', style }: P) => (
  <div aria-hidden className={`sk ${pill ? 'pill' : ''} ${className}`} style={{ width: w, height: h, ...style }} />
)

/** Envoltorio accesible: anuncia «cargando» una sola vez. */
export const Cargando = ({ children, etiqueta = 'Cargando' }: { children: React.ReactNode; etiqueta?: string }) => (
  <div role="status" aria-busy="true" aria-live="polite">
    <span className="sr-only">{etiqueta}…</span>
    {children}
  </div>
)

/* Esqueletos con la forma de cada bloque (se completan al programar las pantallas) */
export const SkTarjetaSala = () => (
  <div style={{ display: 'grid', gap: 12 }}>
    <Sk className="foto" />
    <div style={{ display: 'flex', justifyContent: 'space-between' }}><Sk w="40%" h={22} /><Sk w={60} h={22} /></div>
    <Sk w="70%" className="linea" />
  </div>
)
export const SkFilaTablero = () => (
  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr 1fr 1fr 110px', gap: 24, alignItems: 'center', padding: '18px 0' }}>
    <Sk h={32} /><Sk h={28} /><Sk h={16} /><Sk h={16} /><Sk h={36} pill />
  </div>
)
export const SkTablero = ({ filas = 4 }: { filas?: number }) => (
  <Cargando etiqueta="Cargando horas libres">
    <div className="sk-tablero">{Array.from({ length: filas }, (_, i) => <SkFilaTablero key={i} />)}</div>
  </Cargando>
)
export const SkResultados = ({ n = 6 }: { n?: number }) => (
  <Cargando etiqueta="Buscando salas libres">
    <div className="grid12" style={{ rowGap: 40 }}>
      {Array.from({ length: n }, (_, i) => <div key={i} style={{ gridColumn: 'span 4' }}><SkTarjetaSala /></div>)}
    </div>
  </Cargando>
)
