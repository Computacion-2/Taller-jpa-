import { ButtonLink } from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/** Ruta inexistente dentro de la aplicacion. */
export default function NotFoundPage() {
  useDocumentTitle('Página no encontrada');
  return (
    <section className="status-page">
      <span className="status-page__icon"><Icon name="search" size={36} /></span>
      <p className="status-page__code">404</p>
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe o fue movida.</p>
      <ButtonLink to="/" icon="home">Volver al inicio</ButtonLink>
    </section>
  );
}
