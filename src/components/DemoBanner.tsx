/** La web nueva no tiene base de datos: nada de lo que se «reserva» aquí existe de verdad. */
export const DemoBanner = () => (
  <div role="note" style={{ background: 'var(--amber)', color: '#012436', fontSize: 14, textAlign: 'center', padding: '8px 16px' }}>
    <strong>Demostración.</strong> Esta reserva es de prueba: no se aparta ninguna sala. Para reservar de verdad,{' '}
    <a href="https://cafe.nave.company" style={{ color: 'inherit' }}>entra al sitio oficial</a> o escríbenos por WhatsApp.
  </div>
)
