# Architectural Snapshot

Project Context: POS_MQERK
Tech Stack: React, JavaScript, Database (ORM/ODM), TypeScript, CSS, Tailwind CSS, HTML, Vite
Scale: 42 Analyzed Modules

## Metadata
- Proyecto: POS_MQERK
- Archivo: snapshot.md
- Generado en: 29/6/2026, 12:01:21 p.m.
- Modo: deterministic local analysis
- Vigencia: úsalo como mapa de referencia y valida contra el código activo antes de tomar decisiones delicadas.

## Qué Pasarle A Un Agente
- Instrucciones operativas de la tarea actual.
- Este snapshot como contexto base del repositorio.
- Los archivos concretos que el snapshot marca como hotspots o fuentes de verdad.
- No le pases dumps largos de código salvo que la tarea ya esté localizada.

## Lectura de Confianza
- Hechos verificables: entry points detectados, tipos de archivo, relaciones del grafo, conexiones entrantes/salientes, contratos extraídos por regex y métricas de tamaño.
- Heurísticas: fuentes de verdad, flujos críticos, rol inferido del archivo y complejidad estimada.

## Identidad del Proyecto
- Descripción: POS_MQERK está orientado a extraer contexto estructural útil desde un repositorio local.
- Resumen arquitectónico: Frontend detectado con 42 archivos principales de interfaz. Se mapearon 41 relaciones entre módulos. Los hotspots más conectados son supabase.js (POS_MQERK/FR-Tickets/src/lib/supabase.js) [11], App.jsx (POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx) [10], index.js (POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js) [7], App.jsx (POS_MQERK/FR-Tickets/src/App.jsx) [7].
- Entry points probables: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/create-checkout-session/index.ts, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/stripe-webhook/index.ts, POS_MQERK/FR-Tickets/src/App.jsx, POS_MQERK/FR-Tickets/src/main.jsx
- Directorios principales: Fenix-Retail-app, FR-Tickets
- Tipos de archivo dominantes: .jsx (22), .js (13), .ts (3), .css (3), .html (1)

## Capacidades Detectadas
- Capacidades base: N/A
- Archivos núcleo: N/A
- Estrategia: análisis determinístico primero y enriquecimiento con IA solo como capa opcional.

## Restricciones de Lectura
- Modelo local-first: no asumir SaaS, multiusuario ni servicio remoto sin evidencia explícita.
- Persistencia: la persistencia detectada es local; no afirmar nube o base de datos de usuarios sin evidencia.
- Regla de inferencia: si una capacidad no aparece en archivos, rutas, dependencias o funciones detectadas, no la inventes.

## Fuentes de Verdad
Esta sección es heurística. Señala archivos donde probablemente viven decisiones reales del sistema según ruta, nombre y señales del código.
- Reglas de negocio: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/create-checkout-session/index.ts, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/stripe-webhook/index.ts
  Nota: Aquí suelen vivir decisiones funcionales, validaciones y cálculo de estados.
- Estado global y contexto: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/providers/auth-provider.jsx
  Nota: Aquí suele vivir el acceso global, la sesión y la propagación de estado.
- Integraciones y API: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/asesores/RegistroAsesor.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/configuracion/ScreenConfiguracion.jsx
  Nota: Aquí suelen vivir llamadas externas, endpoints y capa de integración.
- UI y orquestación: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/FR-Tickets/src/App.jsx
  Nota: Aquí suelen vivir pantallas, flujos visibles y orquestadores de interfaz.
- Autenticación y acceso: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/create-checkout-session/index.ts
  Nota: Aquí suele vivir el control de acceso, sesión y reglas de identidad.

## Flujos Críticos
Esta sección es heurística. No documenta todo el negocio; marca rutas de lectura que suelen cambiar decisiones antes de editar código.

### Autenticación y acceso
- Por qué importa: Conviene empezar aquí si el flujo depende de sesión, permisos o acceso global.
- Archivos guía: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/create-checkout-session/index.ts, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/stripe-webhook/index.ts, POS_MQERK/FR-Tickets/src/App.jsx

### Pagos y bloqueo funcional
- Por qué importa: Conviene revisar estas piezas si el negocio depende de validación, tolerancia, bloqueo o desbloqueo.
- Archivos guía: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/create-checkout-session/index.ts, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/stripe-webhook/index.ts, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/pagos/PagoTarjetaStripe.jsx

### Onboarding o navegación principal
- Por qué importa: Ayuda a reconstruir por dónde entra el usuario y cómo se mueve entre pantallas.
- Archivos guía: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/create-checkout-session/index.ts, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/supabase/functions/stripe-webhook/index.ts

### Estado global del usuario
- Por qué importa: Útil para detectar dónde vive la información compartida que condiciona la UI.
- Archivos guía: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/FR-Tickets/src/components/TicketPreview.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/asesores/RegistroAsesor.jsx

## Prioridad de Lectura
1. supabase.js (POS_MQERK/FR-Tickets/src/lib/supabase.js) [11]
2. App.jsx (POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx) [10]
3. index.js (POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js) [7]
4. App.jsx (POS_MQERK/FR-Tickets/src/App.jsx) [7]
5. use-auth-context.js (POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js) [5]
6. Login.jsx (POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Login.jsx) [4]

## Hotspots con Contrato Corto
- supabase.js: módulo de soporte del proyecto trivial (4L, 1 export)
- App.jsx: integración, servicio o capa de acceso; complejidad high; 10786 lineas; exports N/A
- index.js: componente, pantalla u orquestador de interfaz; complejidad medium; 65 lineas; exports N/A
- App.jsx: componente, pantalla u orquestador de interfaz; complejidad medium; 191 lineas; exports default App()
- use-auth-context.js: hook personalizado que encapsula lógica reutilizable trivial (8L, 1 export)
- Login.jsx: componente, pantalla u orquestador de interfaz; complejidad high; 582 lineas; exports default LoginScreen({ navigation })

## Capas y Directorios
- Fenix-Retail-app
- FR-Tickets

- [FENIX-RETAIL-APP] App.jsx, index.js, index.ts, index.ts, RegistroAsesor.jsx, ConstellationBackground.jsx
- [FR-TICKETS] App.jsx, main.jsx, App.css, Login.jsx, SearchBar.jsx, SizeSelector.jsx

## Relaciones Clave Del Grafo
App.jsx -> global.css, App.jsx -> RegistroEstudiantes.jsx, App.jsx -> RegistroAsesor.jsx, App.jsx -> use-auth-context.js, App.jsx -> HeaderAdmin.jsx, App.jsx -> ScreenConfiguracion.jsx, App.jsx -> RegistroVenta.jsx, App.jsx -> PagoTarjetaStripe.jsx

## Lectura del Grafo
- supabase.js: 11 conexiones totales (0 salientes, 11 entrantes). Usa -> N/A. Es usado por -> App.jsx, Login.jsx, RegistroAsesor.jsx, ScreenConfiguracion.jsx.
- App.jsx: 10 conexiones totales (9 salientes, 1 entrantes). Usa -> global.css, RegistroEstudiantes.jsx, RegistroAsesor.jsx, use-auth-context.js. Es usado por -> index.js.
- index.js: 7 conexiones totales (7 salientes, 0 entrantes). Usa -> Login.jsx, auth-provider.jsx, use-auth-context.js, App.jsx. Es usado por -> N/A.
- App.jsx: 7 conexiones totales (6 salientes, 1 entrantes). Usa -> Login.jsx, TicketPreview.jsx, supabase.js, SearchBar.jsx. Es usado por -> main.jsx.
- use-auth-context.js: 5 conexiones totales (0 salientes, 5 entrantes). Usa -> N/A. Es usado por -> App.jsx, index.js, ScreenConfiguracion.jsx, splash-screen-controller.jsx.
- Login.jsx: 4 conexiones totales (3 salientes, 1 entrantes). Usa -> supabase.js, ConstellationBackground.jsx, HeaderAdmin.jsx. Es usado por -> index.js.
- ScreenConfiguracion.jsx: 3 conexiones totales (2 salientes, 1 entrantes). Usa -> supabase.js, use-auth-context.js. Es usado por -> App.jsx.
- HeaderAdmin.jsx: 3 conexiones totales (0 salientes, 3 entrantes). Usa -> N/A. Es usado por -> App.jsx, Login.jsx, Register.jsx.

## Estructura de Conexiones por Nodo
Este bloque ayuda a explicar cómo se conecta cada archivo crítico dentro del grafo para que otro agente o persona entienda el mapa sin abrir el canvas.

### supabase.js
- Archivo: POS_MQERK/FR-Tickets/src/lib/supabase.js
- Centralidad: 0
- Rol inferido: módulo de soporte del proyecto
- Complejidad estimada: low
- Lineas no vacias: 4
- Confianza de lectura: medium (path)
- Contratos detectados: N/A
- Usa directamente: N/A
- Es usado por: POS_MQERK/FR-Tickets/src/App.jsx, POS_MQERK/FR-Tickets/src/components/Login.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/asesores/RegistroAsesor.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/configuracion/ScreenConfiguracion.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/estudiantes/RegistroEstudiantes.jsx
- Impacto secundario probable: POS_MQERK/FR-Tickets/src/components/Login.jsx, POS_MQERK/FR-Tickets/src/components/TicketPreview.jsx, POS_MQERK/FR-Tickets/src/components/SearchBar.jsx, POS_MQERK/FR-Tickets/src/components/TransactionTable.jsx, POS_MQERK/FR-Tickets/src/components/SizeSelector.jsx

### App.jsx
- Archivo: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx
- Centralidad: 0
- Rol inferido: integración, servicio o capa de acceso
- Complejidad estimada: high
- Lineas no vacias: 10786
- Confianza de lectura: high (path+code)
- Contratos detectados: N/A
- Usa directamente: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/global.css, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/estudiantes/RegistroEstudiantes.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/asesores/RegistroAsesor.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/HeaderAdmin.jsx
- Es usado por: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js
- Impacto secundario probable: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Login.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/providers/auth-provider.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Register.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/splash-screen-controller.jsx

### index.js
- Archivo: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js
- Centralidad: 0
- Rol inferido: componente, pantalla u orquestador de interfaz
- Complejidad estimada: medium
- Lineas no vacias: 65
- Confianza de lectura: medium (code)
- Contratos detectados: N/A
- Usa directamente: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Login.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/providers/auth-provider.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Register.jsx
- Es usado por: N/A
- Impacto secundario probable: N/A

### App.jsx
- Archivo: POS_MQERK/FR-Tickets/src/App.jsx
- Centralidad: 0
- Rol inferido: componente, pantalla u orquestador de interfaz
- Complejidad estimada: medium
- Lineas no vacias: 191
- Confianza de lectura: medium (code)
- Contratos detectados: default App()
- Usa directamente: POS_MQERK/FR-Tickets/src/components/Login.jsx, POS_MQERK/FR-Tickets/src/components/TicketPreview.jsx, POS_MQERK/FR-Tickets/src/lib/supabase.js, POS_MQERK/FR-Tickets/src/components/SearchBar.jsx, POS_MQERK/FR-Tickets/src/components/TransactionTable.jsx
- Es usado por: POS_MQERK/FR-Tickets/src/main.jsx
- Impacto secundario probable: POS_MQERK/FR-Tickets/src/index.css

### use-auth-context.js
- Archivo: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js
- Centralidad: 0
- Rol inferido: hook personalizado que encapsula lógica reutilizable
- Complejidad estimada: low
- Lineas no vacias: 8
- Confianza de lectura: high (path+code)
- Contratos detectados: useAuthContext()
- Usa directamente: N/A
- Es usado por: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/configuracion/ScreenConfiguracion.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/splash-screen-controller.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/providers/auth-provider.jsx
- Impacto secundario probable: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/global.css, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/estudiantes/RegistroEstudiantes.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/asesores/RegistroAsesor.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/HeaderAdmin.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/configuracion/ScreenConfiguracion.jsx

### Login.jsx
- Archivo: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Login.jsx
- Centralidad: 0
- Rol inferido: componente, pantalla u orquestador de interfaz
- Complejidad estimada: high
- Lineas no vacias: 582
- Confianza de lectura: high (path+code)
- Contratos detectados: default LoginScreen({ navigation })
- Usa directamente: POS_MQERK/FR-Tickets/src/lib/supabase.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/backgrounds/ConstellationBackground.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/HeaderAdmin.jsx
- Es usado por: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js
- Impacto secundario probable: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/providers/auth-provider.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Register.jsx, POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/splash-screen-controller.jsx

