import { useLocation } from 'react-router';
import { ButtonLink } from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/** Se muestra cuando el rol del usuario no tiene acceso a la ruta solicitada. */
export default function ForbiddenPage() {
  useDocumentTitle('Acceso denegado');
  const location = useLocation();
  return (
    <section className="status-page">
      <span className="status-page__icon status-page__icon--danger"><Icon name="lock" size={36} /></span>
      <p className="status-page__code">403</p>
      <h1>Acceso denegado</h1>
      <p>
        Tu rol no tiene permiso para abrir
        {location.state?.from ? <code> {location.state.from}</code> : ' esta sección'}.
        Si crees que es un error, contacta a un administrador.
      </p>
      <ButtonLink to="/" icon="home">Volver al inicio</ButtonLink>
    </section>
  );
}
