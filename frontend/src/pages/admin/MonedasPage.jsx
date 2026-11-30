import CrudPage from '../../components/crud/CrudPage';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { monedasService } from '../../api/services';

const columns = [
  { key: 'codigo', header: 'Código', render: (m) => <code className="code">{m.codigo}</code> },
  { key: 'nombre', header: 'Nombre' },
  { key: 'simbolo', header: 'Símbolo', render: (m) => m.simbolo || '—' },
];

const fields = [
  {
    name: 'codigo', label: 'Código ISO', required: true, maxLength: 3, placeholder: 'COP',
    pattern: { regex: /^[A-Za-z]{3}$/, message: 'Debe tener exactamente 3 letras.' },
  },
  { name: 'nombre', label: 'Nombre', required: true, maxLength: 50, placeholder: 'Peso colombiano' },
  { name: 'simbolo', label: 'Símbolo', maxLength: 5, placeholder: '$' },
];

/** CRUD del catalogo de monedas (/api/monedas, escritura solo para administradores). */
export default function MonedasPage() {
  useDocumentTitle('Monedas');
  return (
    <CrudPage
      title="Monedas"
      subtitle="Catálogo de monedas disponibles para los perfiles de usuario."
      entity={{ singular: 'moneda', female: true }}
      service={monedasService}
      columns={columns}
      fields={fields}
      transform={(body) => ({ ...body, codigo: body.codigo.toUpperCase() })}
    />
  );
}
