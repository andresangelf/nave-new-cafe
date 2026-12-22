# NAVE Café · nueva web de reservas

Base en Vite + React + TypeScript. Diseño: Figma `Ol6gNUSuwNLbNZyemQISgG` (reservas 1199:1019, paneles 1213:865, nota de trama 1227:5390).

- **Datos de demostración.** No hay conexión al sitio actual (cafe.nave.company, de otro desarrollador). `DemoBanner` avisa que nada se aparta de verdad.
- **Tokens** en `src/styles/tokens.css` (claro/oscuro, `data-tema`). Claro: degradado ligero. Oscuro: fondo sólido.
- **Carga:** `src/components/Skeleton.tsx` (esqueletos con la forma del contenido).
- **Trama de puntos:** `src/components/DotGrid.tsx` (hover solo con puntero fino, quieta en celular y con reduced-motion).
- **Fuentes:** Standerd y Lenia Mono son licenciadas; no se incluyen. Respaldo: Inter Tight y JetBrains Mono. Para usarlas, agregá los archivos en `public/fonts` y sus `@font-face`.
- Fotos de salas (5:4) en `public/salas`.

`npm i && npm run dev` · `npm run build`
