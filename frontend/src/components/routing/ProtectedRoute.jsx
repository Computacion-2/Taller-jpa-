import { Navigate, Outlet, useLocation } from 'react-router';
import Button from '../ui/Button';
import { FullPageLoader } from '../ui/Spinner';
import { EmptyState } from '../ui/Feedback';
import { useAuth } from '../../hooks/useAuth';

/**
 * Wrapper de rutas protegidas.
 * - Sin sesion: redirige a /login y recuerda la ruta solicitada.
 * - Con sesion pero sin la autoridad requerida (allow): redirige a /acceso-denegado.
 * Se usa como elemento de una ruta padre (<Outlet />) o envolviendo un componente (children).
 */
export default function ProtectedRoute({ allow, children }) {
  const { status, hasAnyAuthority, profileError, retryProfile, logout } = useAuth();
  const location = useLocation();

  if (status === 'checking' && profileError) {
    return (
      <div className="full-loader">
        <EmptyState
          icon="alert"
          title="No se pudo recuperar tu sesión"
          message={profileError}
          action={(
            <div className="row-actions">
              <Button icon="refresh" onClick={retryProfile}>Reintentar</Button>
              <Button variant="secondary" onClick={() => logout()}>Iniciar sesión de nuevo</Button>
            </div>
          )}
        />
      </div>
    );
  }
  if (status === 'checking') {
    return <FullPageLoader message="Verificando tu sesión..." />;
  }
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (!hasAnyAuthority(allow)) {
    return <Navigate to="/acceso-denegado" replace state={{ from: location.pathname }} />;
  }
  return children ?? <Outlet />;
}
