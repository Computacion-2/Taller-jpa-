import CrudPage from '../../components/crud/CrudPage';
import { Badge, EnumBadge } from '../../components/ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { permisosService, rolesService } from '../../api/services';
import { enumOptions } from '../../utils/enums';

/** CRUD de roles (/api/admin/roles) con la seleccion de sus permisos. */
export default function RolesPage() {
  useDocumentTitle('Roles');
  const permisos = useCatalog(permisosService);

  const columns = [
    { key: 'nombre', header: 'Rol', render: (r) => <strong>{r.nombre}</strong> },
    { key: 'descripcion', header: 'Descripción', render: (r) => r.descripcion || '—' },
    {
      key: 'permisoIds',
      header: 'Permisos',
      render: (r) => (
        <div className="badge-list">
          {r.permisoIds.map((id) => <Badge key={id} tone="info">{permisos.nameOf(id)}</Badge>)}
        </div>
      ),
      searchValue: (r) => r.permisoIds.map(permisos.nameOf).join(' '),
    },
    { key: 'estado', header: 'Estado', render: (r) => <EnumBadge type="estado" value={r.estado} /> },
  ];

  const fields = [
    { name: 'nombre', label: 'Nombre', required: true, maxLength: 50, placeholder: 'Ej. TESORERO', hint: 'El JWT lo incluye como ROLE_<NOMBRE>.' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estado') },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 200 },
    { name: 'permisoIds', label: 'Permisos', type: 'checkboxes', numeric: true, required: true, options: permisos.options },
  ];

  return (
    <CrudPage
      title="Roles"
      subtitle="Agrupan permisos. Cada usuario debe tener al menos un rol."
      entity={{ singular: 'rol' }}
      service={rolesService}
      columns={columns}
      fields={fields}
      defaults={{ estado: 'ACTIVO', permisoIds: [] }}
      transform={(body) => ({ ...body, nombre: body.nombre.toUpperCase() })}
    />
  );
}
