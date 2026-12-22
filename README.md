# NAVE Café · nueva web de reservas

Base en Vite + React + TypeScript. Diseño: Figma `Ol6gNUSuwNLbNZyemQISgG` (reservas 1199:1019, paneles 1213:865, nota de trama 1227:5390).

- **Datos de demostración.** No hay conexión al sitio actual (cafe.nave.company, de otro desarrollador). `DemoBanner` avisa que nada se aparta de verdad.
- **Tokens** en `src/styles/tokens.css` (claro/oscuro, `data-tema`). Fondos sólidos en claro y oscuro, sin degradados.
- **Carga:** `src/components/Skeleton.tsx` (esqueletos con la forma del contenido).
- **Trama de puntos:** `src/components/DotGrid.tsx` (hover solo con puntero fino, quieta en celular y con reduced-motion).
- **Fuentes:** Standerd y Lenia Mono (licenciadas) se sirven desde `public/fonts` y NO se versionan (repo público). Sin ellas, cae a Inter Tight y JetBrains Mono.
- Fotos de salas (5:4) en `public/salas`.

`npm i && npm run dev` · `npm run build`
