import CrudPage from '../../components/crud/CrudPage';
import { EnumBadge } from '../../components/ui/Feedback';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { permisosService } from '../../api/services';
import { enumOptions } from '../../utils/enums';

const columns = [
  { key: 'nombre', header: 'Permiso', render: (p) => <code className="code">{p.nombre}</code> },
  { key: 'descripcion', header: 'Descripción', render: (p) => p.descripcion || '—' },
  { key: 'estado', header: 'Estado', render: (p) => <EnumBadge type="estado" value={p.estado} /> },
];

const fields = [
  {
    name: 'nombre', label: 'Nombre', required: true, maxLength: 100, placeholder: 'Ej. GESTIONAR_FINANZAS',
    hint: 'Este nombre es la autoridad que aparece en el JWT.',
  },
  { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estado') },
  { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 250 },
];

/** CRUD de permisos (/api/admin/permisos). */
export default function PermisosPage() {
  useDocumentTitle('Permisos');
  return (
    <CrudPage
      title="Permisos"
      subtitle="Autoridades que se asignan a los roles. Desactivar un permiso lo retira de inmediato a todos los usuarios."
      entity={{ singular: 'permiso' }}
      service={permisosService}
      columns={columns}
      fields={fields}
      defaults={{ estado: 'ACTIVO' }}
      transform={(body) => ({ ...body, nombre: body.nombre.toUpperCase().replace(/\s+/g, '_') })}
    />
  );
}
