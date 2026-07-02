# Hotspots & Deuda Técnica: POS_MQERK

## Hotspots Prioritarios
1. supabase.js
   Path: POS_MQERK/FR-Tickets/src/lib/supabase.js
   Importancia: 11
   Tipo: .js
   Rol: módulo de soporte del proyecto
   Complejidad estimada: low
   Lineas no vacias: 4
   Confianza: medium (path)
   Contratos detectados: N/A
2. App.jsx
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/App.jsx
   Importancia: 10
   Tipo: .jsx
   Rol: integración, servicio o capa de acceso
   Complejidad estimada: high
   Lineas no vacias: 10786
   Confianza: high (path+code)
   Contratos detectados: N/A
3. index.js
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/index.js
   Importancia: 7
   Tipo: .js
   Rol: componente, pantalla u orquestador de interfaz
   Complejidad estimada: medium
   Lineas no vacias: 65
   Confianza: medium (code)
   Contratos detectados: N/A
4. App.jsx
   Path: POS_MQERK/FR-Tickets/src/App.jsx
   Importancia: 7
   Tipo: .jsx
   Rol: componente, pantalla u orquestador de interfaz
   Complejidad estimada: medium
   Lineas no vacias: 191
   Confianza: medium (code)
   Contratos detectados: default App()
5. use-auth-context.js
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/hooks/use-auth-context.js
   Importancia: 5
   Tipo: .js
   Rol: hook personalizado que encapsula lógica reutilizable
   Complejidad estimada: low
   Lineas no vacias: 8
   Confianza: high (path+code)
   Contratos detectados: useAuthContext()
6. Login.jsx
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Login.jsx
   Importancia: 4
   Tipo: .jsx
   Rol: componente, pantalla u orquestador de interfaz
   Complejidad estimada: high
   Lineas no vacias: 582
   Confianza: high (path+code)
   Contratos detectados: default LoginScreen({ navigation })
7. ScreenConfiguracion.jsx
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/configuracion/ScreenConfiguracion.jsx
   Importancia: 3
   Tipo: .jsx
   Rol: componente, pantalla u orquestador de interfaz
   Complejidad estimada: high
   Lineas no vacias: 504
   Confianza: high (path+code)
   Contratos detectados: default ScreenConfiguracion()
8. HeaderAdmin.jsx
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/components/HeaderAdmin.jsx
   Importancia: 3
   Tipo: .jsx
   Rol: integración, servicio o capa de acceso
   Complejidad estimada: high
   Lineas no vacias: 345
   Confianza: high (path+code)
   Contratos detectados: N/A
9. auth-provider.jsx
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/providers/auth-provider.jsx
   Importancia: 3
   Tipo: .jsx
   Rol: integración, servicio o capa de acceso
   Complejidad estimada: medium
   Lineas no vacias: 63
   Confianza: high (path+code)
   Contratos detectados: default AuthProvider({ children })
10. Register.jsx
   Path: POS_MQERK/Fenix-Retail-app/fenix-retail-2.0/screens/Register.jsx
   Importancia: 3
   Tipo: .jsx
   Rol: componente, pantalla u orquestador de interfaz
   Complejidad estimada: high
   Lineas no vacias: 314
   Confianza: high (path+code)
   Contratos detectados: default RegisterScreen({ navigation })

## Recomendaciones de Acción
- Revisa primero los archivos con más conexiones entrantes: suelen ser utilidades compartidas o núcleos frágiles.
- Revisa luego los archivos con más conexiones salientes: suelen ser orquestadores o pantallas con demasiadas responsabilidades.
- Antes de refactorizar, sigue las relaciones del grafo para evitar romper cadenas de dependencias ocultas.
