import { DemoBanner } from './components/DemoBanner'
import { DotGrid } from './components/DotGrid'
import { SkResultados, SkTablero } from './components/Skeleton'
import { useTema } from './hooks/useTema'
import { SALAS } from './data/salas'

// Pantalla provisional: valida tokens, tema, trama y skeletons. Las pantallas reales se programan tras el visto bueno del diseño.
export default function App() {
  const { tema, alternar } = useTema()
  return (
    <div className="fondo">
      <DemoBanner />
      <section style={{ position: 'relative', padding: '96px 0' }}>
        <DotGrid />
        <div className="contenedor" style={{ position: 'relative', zIndex: 1 }}>
          <p className="eyebrow">Base técnica · {SALAS.length} salas</p>
          <h1 className="titulo-88">Reservá tu sala<br /><span className="grad-texto">desde $15 la hora</span></h1>
          <button className="btn" onClick={alternar} style={{ marginTop: 32 }}>Tema: {tema}</button>
        </div>
      </section>
      <div className="contenedor" style={{ display: 'grid', gap: 48, paddingBottom: 96 }}>
        <SkTablero />
        <SkResultados />
      </div>
    </div>
  )
}
