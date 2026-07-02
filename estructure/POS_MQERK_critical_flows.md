# Critical Flows: POS_MQERK

## Metadata
- Proyecto: POS_MQERK
- Archivo: critical_flows.md
- Generado en: 29/6/2026, 12:03:36 p.m.
- Modo: deterministic local analysis
- Vigencia: úsalo como mapa de referencia y valida contra el código activo antes de tomar decisiones delicadas.

## Qué Es Este Archivo
Documento corto para separar flujos operativos y fuentes de verdad del resto del mapa técnico.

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

## Recomendación de Uso
- Léelo antes de editar si la tarea toca reglas funcionales, contexto global o integraciones.
- Cruza este archivo con snapshot y graph guide si necesitas más detalle estructural.
