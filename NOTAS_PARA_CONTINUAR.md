# Cómo seguir con otro Claude

Repo: `andresangelf/nave-new-cafe` (público). Vercel despliega solo con cada push a `main` (https://nave-new-cafe.vercel.app). Todo es **demostración**: nada se aparta, cobra ni envía de verdad. Figma manda sobre el código (archivo `Ol6gNUSuwNLbNZyemQISgG`, página 1199:1019 y paneles 1213:865). Textos en «tú».

## Qué está hecho (23 dic 2026)
- Pasos 1 a 4 de reserva, pase con código de barras, Mi reserva (`/reserva/:ref`), descuento de ESI, enlace del chat (`/confirmar`).
- Paneles admin y host: calendario, semana, reservas, bloqueos, salas, equipo, Nueva reserva, Por llegar, En la sala, Extender, Casos, Café.
- Café (`/cafe`): cantidad en la fila, tamaño y extras, Tu pedido, confirmar (`/cafe/pedido`), recibido (`/cafe/pedido/listo`). Estado en `src/lib/pedido.tsx`, menú en `src/data/cafe.ts`.
- Fuentes Standerd y Lenia Mono en `public/fonts`, por decisión de Ángel.

## Qué falta
- Comparar con Figma, pixel a pixel, anchos de columna de tablas y el pedido en oscuro y celular.
- Pedido: estados «En preparación» y «Listo» (hoy solo «Recibido» y «Cancelado»), «Agotado» sin productos marcados, «Quiero pedir algo de la barra» desde el paso 3 y enlace desde Mi reserva (`/cafe?sala=CÓDIGO`).
- Segunda tanda de funciones (`funciones_que_faltan.md` en nave-contexto): no está diseñada en Figma todavía.
- Datos reales: no hay base de datos; todo sale de `src/lib/demo.ts` y `src/lib/store.tsx`.

## Por dónde seguir
1. `npm install && npm run build`; `npx vite preview --port 4173` para probar. `?tema=oscuro` fuerza el modo oscuro.
2. Pide al hilo de Figma las pantallas nuevas, léelas con el MCP de Figma y programa solo lo diseñado. No inventes datos ni mensajes reales.
3. Commits con `git -c user.name=Claude -c user.email=noreply@anthropic.com`, sin secretos ni tokens.
