# System View: POS_MQERK

## Lectura de Confianza
- Hechos verificables: capas listadas desde rutas reales y relaciones extraídas del grafo.
- Heurísticas: roles inferidos y lecturas semánticas cortas para acelerar onboarding.

## Capas Detectadas
- [Fenix-Retail-app/fenix-retail-2.0]: App.jsx, index.js, index.ts, index.ts, RegistroAsesor.jsx, ConstellationBackground.jsx, ScreenConfiguracion.jsx, RegistroEstudiantes.jsx, HeaderAdmin.jsx, index.native.js, index.web.js, PagoTarjetaStripe.jsx...
- [FR-Tickets]: eslint.config.js, index.html, vite.config.js
- [FR-Tickets/src]: App.jsx, main.jsx, App.css, Login.jsx, SearchBar.jsx, SizeSelector.jsx, TicketPreview.jsx, TransactionTable.jsx, index.css, supabase.js

## Módulos Más Conectados
- supabase.js: 11 conexiones (0 salientes, 11 entrantes)
  Usa -> N/A
  Es usado por -> App.jsx, Login.jsx, RegistroAsesor.jsx, ScreenConfiguracion.jsx
- App.jsx: 10 conexiones (9 salientes, 1 entrantes)
  Usa -> global.css, RegistroEstudiantes.jsx, RegistroAsesor.jsx, use-auth-context.js
  Es usado por -> index.js
- index.js: 7 conexiones (7 salientes, 0 entrantes)
  Usa -> Login.jsx, auth-provider.jsx, use-auth-context.js, App.jsx
  Es usado por -> N/A
- App.jsx: 7 conexiones (6 salientes, 1 entrantes)
  Usa -> Login.jsx, TicketPreview.jsx, supabase.js, SearchBar.jsx
  Es usado por -> main.jsx
- use-auth-context.js: 5 conexiones (0 salientes, 5 entrantes)
  Usa -> N/A
  Es usado por -> App.jsx, index.js, ScreenConfiguracion.jsx, splash-screen-controller.jsx
- Login.jsx: 4 conexiones (3 salientes, 1 entrantes)
  Usa -> supabase.js, ConstellationBackground.jsx, HeaderAdmin.jsx
  Es usado por -> index.js
- ScreenConfiguracion.jsx: 3 conexiones (2 salientes, 1 entrantes)
  Usa -> supabase.js, use-auth-context.js
  Es usado por -> App.jsx
- HeaderAdmin.jsx: 3 conexiones (0 salientes, 3 entrantes)
  Usa -> N/A
  Es usado por -> App.jsx, Login.jsx, Register.jsx
- auth-provider.jsx: 3 conexiones (2 salientes, 1 entrantes)
  Usa -> supabase.js, use-auth-context.js
  Es usado por -> index.js
- Register.jsx: 3 conexiones (2 salientes, 1 entrantes)
  Usa -> supabase.js, HeaderAdmin.jsx
  Es usado por -> index.js

## Flujos de Dependencia
- App.jsx -> global.css
- App.jsx -> RegistroEstudiantes.jsx
- App.jsx -> RegistroAsesor.jsx
- App.jsx -> use-auth-context.js
- App.jsx -> HeaderAdmin.jsx
- App.jsx -> ScreenConfiguracion.jsx
- App.jsx -> RegistroVenta.jsx
- App.jsx -> PagoTarjetaStripe.jsx
- App.jsx -> supabase.js
- index.js -> Login.jsx
- index.js -> auth-provider.jsx
- index.js -> use-auth-context.js
- index.js -> App.jsx
- index.js -> Register.jsx
- index.js -> splash-screen-controller.jsx
- index.js -> global.css
- App.jsx -> Login.jsx
- App.jsx -> TicketPreview.jsx
- App.jsx -> supabase.js
- App.jsx -> SearchBar.jsx
