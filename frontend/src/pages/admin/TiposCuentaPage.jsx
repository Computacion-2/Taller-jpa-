import CrudPage from '../../components/crud/CrudPage';
import { EnumBadge } from '../../components/ui/Feedback';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { tiposCuentaService } from '../../api/services';
import { enumOptions } from '../../utils/enums';

const columns = [
  { key: 'nombre', header: 'Tipo', render: (t) => <strong>{t.nombre}</strong> },
  { key: 'descripcion', header: 'Descripción', render: (t) => t.descripcion || '—' },
  { key: 'estado', header: 'Estado', render: (t) => <EnumBadge type="estado" value={t.estado} /> },
];

const fields = [
  { name: 'nombre', label: 'Nombre', required: true, maxLength: 50, placeholder: 'Ej. Billetera digital' },
  { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estado'), hint: 'Un tipo inactivo no se puede usar en cuentas nuevas.' },
  { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 200 },
];

/** CRUD del catalogo de tipos de cuenta (/api/tipos-cuenta). */
export default function TiposCuentaPage() {
  useDocumentTitle('Tipos de cuenta');
  return (
    <CrudPage
      title="Tipos de cuenta"
      subtitle="Clasificación de las cuentas financieras (efectivo, banco, billetera digital...)."
      entity={{ singular: 'tipo de cuenta' }}
      service={tiposCuentaService}
      columns={columns}
      fields={fields}
      defaults={{ estado: 'ACTIVO' }}
    />
  );
}
