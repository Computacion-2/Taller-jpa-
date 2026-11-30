# Finanzas personales · SPA en React

Single Page Application del Taller Frontend (Computación en Internet II, 2026-02). Consume la API REST de Spring Boot de la carpeta superior: autenticación con JWT, autorización por roles, CORS, validaciones y manejo de los errores `ProblemDetail` del backend.

Stack: **React 19**, **React Router 7**, **Axios**, **Vite 6** y **ESLint 9**. Los estilos son CSS propio (sin librerías de componentes).

## Ejecutar en desarrollo

Requisitos: Node.js 20 o superior y el backend encendido.

1. En la carpeta raíz del proyecto (donde está `pom.xml`), compilar y arrancar el backend:

   ```powershell
   .\mvnw.cmd clean package
   java -jar target/finanzas-back.war
   ```

2. En otra terminal, dentro de `frontend/`:

   ```powershell
   npm install
   npm run dev
   ```

3. Abrir [http://localhost:5173](http://localhost:5173) e ingresar con una cuenta demo (los botones de la pantalla de login llenan los datos):

   | Rol | Correo | Contraseña |
   |---|---|---|
   | Administrador | admin@u.icesi.edu.co | Demo2026! |
   | Usuario | estudiante@u.icesi.edu.co | Demo2026! |

La SPA (puerto 5173) y la API (puerto 8080) son orígenes distintos: el backend lo permite con CORS (`config/CorsConfig.java` y `.cors(Customizer.withDefaults())` en la cadena de la API). Los orígenes permitidos se cambian con la propiedad `app.cors.allowed-origins` o la variable `CORS_ALLOWED_ORIGINS`.

Comandos útiles:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente. |
| `npm run lint` | ESLint con `--max-warnings=0`: cualquier infracción falla. |
| `npm run build` | Limpia `dist/` y genera la versión de producción. |
| `npm run war` | Lint + build + carpeta y WAR para Tomcat en `target/`. |

## Desplegar en Apache Tomcat

Se despliegan **dos apps en el mismo Tomcat 10.1+ u 11** (como en las lecciones de despliegue): el backend como WAR y el front como su propia app.

| App | Archivo en `webapps/` | URL |
|---|---|---|
| Backend | `finanzas-back.war` | `http://<IP>:8080/finanzas-back/api/...` |
| Front | `finanzas-front/` (carpeta) o `finanzas-front.war` | `http://<IP>:8080/finanzas-front/` |

1. Backend: en la raíz, `.\mvnw.cmd clean package` genera `target/finanzas-back.war`.
2. Front: en `frontend/`, `npm run war` genera `target/finanzas-front/` (con `WEB-INF/web.xml`) y `target/finanzas-front.war`.
3. Copiar ambos a `webapps/` (en la sala, con `scp`):

   ```powershell
   scp ..\target\finanzas-back.war computacion@<IP>:~/apache-tomcat-11.0.29/webapps/
   scp target\finanzas-front.war computacion@<IP>:~/apache-tomcat-11.0.29/webapps/
   ```

4. Abrir `http://<IP>:8080/finanzas-front/`, iniciar sesión y recargar en una ruta interna (por ejemplo `/finanzas-front/cuentas`): debe volver a cargar la misma pantalla.

Cómo encajan las piezas:

- `vite.config.js` toma `base` de `VITE_BASE_PATH` (`/finanzas-front/` en `.env.production`), y `src/router.jsx` usa el mismo valor como `basename` de `createBrowserRouter`.
- `public/WEB-INF/web.xml` hace que Tomcat responda `index.html` ante un 404, para que React Router resuelva las rutas al recargar.
- `VITE_API_URL=/finanzas-back` llama a la API con una ruta relativa porque front y back están en el mismo Tomcat (mismo origen). Si el backend estuviera en otro servidor, se pone la URL completa (`http://<IP>:8080/finanzas-back`) y se agrega el origen del front a `CORS_ALLOWED_ORIGINS`.
- **Tomcat compartido de la sala:** cambie `finanzas` por el código de estudiante (`A00123456-back` / `A00123456-front`) en `<finalName>` del `pom.xml` y en `VITE_API_URL` y `VITE_BASE_PATH` de `.env.production`. El script toma el nombre de la app de `VITE_BASE_PATH`.

## Arquitectura

```
src/
├── main.jsx              Proveedores (toasts, sesión) y RouterProvider
├── router.jsx            Mapa de rutas con createBrowserRouter y lazy loading
├── api/                  Capa de servicios (Axios)
│   ├── http.js           Instancia de Axios + interceptores (Bearer token y 401)
│   ├── crudService.js    Fábrica de servicios CRUD reutilizable
│   ├── services.js       Un servicio por recurso del backend
│   ├── errors.js         ProblemDetail → mensajes y errores por campo
│   └── tokenStorage.js   JWT en localStorage ("accessToken")
├── auth/                 Sesión: AuthProvider, decodificación del JWT y roles
├── hooks/                Hooks personalizados
├── components/
│   ├── ui/               Botones, campos, tabla, modal, alertas, toasts, iconos...
│   ├── crud/             CrudPage y EntityForm (CRUD declarativo)
│   ├── layout/           AppLayout, Sidebar, Topbar, AuthLayout
│   ├── routing/          ProtectedRoute (wrapper) y PublicOnlyRoute
│   ├── dashboard/, planes/, admin/   Secciones de páginas concretas
├── pages/                Páginas: generales, finanzas/ y admin/
├── config/navigation.js  Menú lateral con las autoridades de cada sección
├── utils/                Formato, enums, validación, mapeo de formularios
└── styles/               tokens.css (paleta), base, componentes, layout y páginas
```

### Requisitos del taller y dónde se cumplen

| Requisito | Implementación |
|---|---|
| **Componentes reutilizables** | `components/ui/*` (Button, Field, FormControl, DataTable, Modal, ConfirmDialog, Badge, Alert, ProgressBar, StatCard, Tabs, Pagination, Toast). `CrudPage` + `EntityForm` generan tabla, formulario, validación y confirmación a partir de una configuración de columnas y campos: cada página de entidad solo declara lo propio. |
| **Páginas** | 22 páginas en `pages/`: login, registro, inicio, perfil, 403, 404; finanzas (cuentas, movimientos, recurrentes, categorías, presupuestos, deudas y su detalle con abonos, planes y su detalle con aportes/participantes/invitaciones, invitaciones recibidas); administración (usuarios, roles, permisos, asignaciones, monedas, tipos de cuenta). |
| **Hooks** | `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, `useContext`, `useId`. Personalizados: `useAuth`, `useFetch`, `useCrud`, `useCatalog`, `useForm`, `useToast`, `useDebounce`, `useDocumentTitle`, `useUserOptions`. |
| **Enrutamiento** | `react-router` con `createBrowserRouter`, rutas anidadas, `Outlet`, `NavLink`, parámetros (`/deudas/:id`, `/planes/:id`), 404 y carga diferida con `React.lazy`. |
| **Calidad de código** | `eslint.config.js`: reglas de hooks (`exhaustive-deps` como error), accesibilidad (`jsx-a11y`), `eqeqeq`, `curly`, `no-console`, `no-nested-ternary`, `complexity ≤ 15`, `max-lines ≤ 300`, `max-params ≤ 4`, componentes no anidados, valores de contexto memorizados, etc. `npm run lint` usa `--max-warnings=0` y `npm run war` no empaqueta si hay errores. |
| **Integración de servicios** | Axios con una instancia única; el interceptor de request agrega `Authorization: Bearer <token>`; el de response cierra la sesión ante un 401. Los servicios no atrapan errores: los atrapa la vista y muestra el `detail` del ProblemDetail (los errores 400 se asignan a cada campo). Cubre los 15 recursos del backend (listar, crear, actualizar y eliminar; consulta por id en los detalles de deuda y plan), además de login, registro, `/me`, cambio de contraseña y, en usuarios, paginación con filtros, cambio de estado, asignar/retirar rol y restablecer contraseña. |
| **Protección de rutas** | `ProtectedRoute` es el wrapper: sin sesión redirige a `/login` (y al entrar vuelve a la ruta pedida); con `allow={[...]}` exige una autoridad del JWT (`ROLE_ADMINISTRADOR` o `GESTIONAR_FINANZAS`) y, si falta, lleva a `/acceso-denegado`. El menú lateral oculta lo que el rol no puede abrir y la sesión se cierra sola cuando vence el token. |
| **Diseño** | Paleta definida en `styles/tokens.css` (verde azulado + ámbar), tipografía y espaciados en escala, mismos componentes en todas las páginas, estados hover/focus/disabled/loading, diseño adaptable a móvil (menú desplegable y tablas en tarjetas). |

### Flujo de autenticación

1. `LoginPage` llama a `login()` de `AuthProvider` → `POST /api/auth/login`.
2. El `accessToken` se guarda en `localStorage` y se pide el perfil con `GET /api/me`.
3. `AuthProvider` decodifica el payload del JWT para leer `authorities` y `exp`; con eso se decide qué rutas y menús ver y cuándo cerrar la sesión.
4. Toda petición posterior lleva el token gracias al interceptor de `api/http.js`. Si el backend responde 401 (token vencido, alterado o usuario desactivado), la sesión se cierra y se vuelve al login con un aviso.

La validación real de la firma y de los permisos siempre la hace el backend: el front solo usa el token para decidir qué mostrar.
