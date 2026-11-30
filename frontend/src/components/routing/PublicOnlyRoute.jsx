import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { FullPageLoader } from '../ui/Spinner';

/**
 * Rutas solo para visitantes (login y registro). Con sesion activa redirige a la ruta que el
 * usuario intentaba abrir antes del login (guardada por ProtectedRoute) o al inicio.
 */
export default function PublicOnlyRoute() {
  const { status, profileError } = useAuth();
  const location = useLocation();
  // Si el perfil no se pudo cargar se muestra el login, para no dejar la pantalla cargando sin fin.
  if (status === 'checking' && !profileError) {
    return <FullPageLoader message="Verificando tu sesión..." />;
  }
  if (status === 'authenticated') {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : '/'} replace />;
  }
  return <Outlet />;
}
