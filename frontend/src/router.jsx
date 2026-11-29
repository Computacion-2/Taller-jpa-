import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/routing/ProtectedRoute';
import PublicOnlyRoute from './components/routing/PublicOnlyRoute';

// Cada pagina se descarga solo cuando se visita (code splitting con React.lazy).
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ForbiddenPage = lazy(() => import('./pages/ForbiddenPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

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
