import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/routing/ProtectedRoute';
import PublicOnlyRoute from './components/routing/PublicOnlyRoute';
import { ADMIN_ACCESS, FINANCE_ACCESS } from './auth/roles';

// Cada pagina se descarga solo cuando se visita (code splitting con React.lazy).
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ForbiddenPage = lazy(() => import('./pages/ForbiddenPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const CuentasPage = lazy(() => import('./pages/finanzas/CuentasPage'));
const MovimientosPage = lazy(() => import('./pages/finanzas/MovimientosPage'));
const RecurrentesPage = lazy(() => import('./pages/finanzas/RecurrentesPage'));
const CategoriasPage = lazy(() => import('./pages/finanzas/CategoriasPage'));
const PresupuestosPage = lazy(() => import('./pages/finanzas/PresupuestosPage'));
const DeudasPage = lazy(() => import('./pages/finanzas/DeudasPage'));
const DeudaDetallePage = lazy(() => import('./pages/finanzas/DeudaDetallePage'));
const PlanesPage = lazy(() => import('./pages/finanzas/PlanesPage'));
const PlanDetallePage = lazy(() => import('./pages/finanzas/PlanDetallePage'));
const InvitacionesPage = lazy(() => import('./pages/finanzas/InvitacionesPage'));

const UsuariosPage = lazy(() => import('./pages/admin/UsuariosPage'));
const RolesPage = lazy(() => import('./pages/admin/RolesPage'));
const PermisosPage = lazy(() => import('./pages/admin/PermisosPage'));
const AsignacionesPage = lazy(() => import('./pages/admin/AsignacionesPage'));
const MonedasPage = lazy(() => import('./pages/admin/MonedasPage'));
const TiposCuentaPage = lazy(() => import('./pages/admin/TiposCuentaPage'));

/**
 * Mapa de rutas de la SPA.
 * - Publicas (solo sin sesion): /login y /registro, fuera de ProtectedRoute.
 * - ProtectedRoute sin allow: exige token (autenticacion).
 * - ProtectedRoute con allow: exige ademas una autoridad del JWT (autorizacion por rol).
 */
const routes = [
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/registro', element: <RegisterPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/perfil', element: <ProfilePage /> },
          { path: '/acceso-denegado', element: <ForbiddenPage /> },
          {
            element: <ProtectedRoute allow={FINANCE_ACCESS} />,
            children: [
              { path: '/cuentas', element: <CuentasPage /> },
              { path: '/movimientos', element: <MovimientosPage /> },
              { path: '/recurrentes', element: <RecurrentesPage /> },
              { path: '/categorias', element: <CategoriasPage /> },
              { path: '/presupuestos', element: <PresupuestosPage /> },
              { path: '/deudas', element: <DeudasPage /> },
              { path: '/deudas/:id', element: <DeudaDetallePage /> },
              { path: '/planes', element: <PlanesPage /> },
              { path: '/planes/:id', element: <PlanDetallePage /> },
              { path: '/invitaciones', element: <InvitacionesPage /> },
            ],
          },
          {
            element: <ProtectedRoute allow={ADMIN_ACCESS} />,
            children: [
              { path: '/admin/usuarios', element: <UsuariosPage /> },
              { path: '/admin/roles', element: <RolesPage /> },
              { path: '/admin/permisos', element: <PermisosPage /> },
              { path: '/admin/asignaciones', element: <AsignacionesPage /> },
              { path: '/admin/monedas', element: <MonedasPage /> },
              { path: '/admin/tipos-cuenta', element: <TiposCuentaPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

// basename = base de Vite sin la barra final ('/finanzas-front' en Tomcat, '' en desarrollo).
export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
});
