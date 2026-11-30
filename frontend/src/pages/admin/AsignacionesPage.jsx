import { useState } from 'react';
import CrudPage from '../../components/crud/CrudPage';
import { PageHeader, Tabs } from '../../components/ui/Layout';
import { useCatalog } from '../../hooks/useCatalog';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { permisosService, rolesPermisosService, rolesService, usuariosRolesService } from '../../api/services';
import { formatDate, todayISO } from '../../utils/format';

const TABS = [
  { id: 'usuarios-roles', label: 'Usuarios y roles', icon: 'users' },
  { id: 'roles-permisos', label: 'Roles y permisos', icon: 'key' },
];

/**
 * Tablas de asignacion con clave compuesta (/api/admin/usuarios-roles y /api/admin/roles-permisos).
 * Al editar solo cambia la fecha; las claves quedan bloqueadas.
 */
export default function AsignacionesPage() {
  useDocumentTitle('Asignaciones');
  const [tab, setTab] = useState(TABS[0].id);
  const users = useUserOptions();
  const roles = useCatalog(rolesService);
  const permisos = useCatalog(permisosService);

  const userRoleColumns = [
    { key: 'usuarioId', header: 'Usuario', render: (a) => <strong>{users.nameOf(a.usuarioId)}</strong>, searchValue: (a) => users.nameOf(a.usuarioId) },
    { key: 'rolId', header: 'Rol', render: (a) => roles.nameOf(a.rolId), searchValue: (a) => roles.nameOf(a.rolId) },
    { key: 'fechaAsignacion', header: 'Asignado', render: (a) => formatDate(a.fechaAsignacion) },
  ];
  const userRoleFields = [
    { name: 'usuarioId', label: 'Usuario', type: 'select', numeric: true, required: true, options: users.options, lockOnEdit: true },
    { name: 'rolId', label: 'Rol', type: 'select', numeric: true, required: true, options: roles.options, lockOnEdit: true },
    { name: 'fechaAsignacion', label: 'Fecha de asignación', type: 'date', required: true },
  ];

  const rolePermissionColumns = [
    { key: 'rolId', header: 'Rol', render: (a) => <strong>{roles.nameOf(a.rolId)}</strong>, searchValue: (a) => roles.nameOf(a.rolId) },
    { key: 'permisoId', header: 'Permiso', render: (a) => <code className="code">{permisos.nameOf(a.permisoId)}</code>, searchValue: (a) => permisos.nameOf(a.permisoId) },
    { key: 'fechaAsignacion', header: 'Asignado', render: (a) => formatDate(a.fechaAsignacion) },
  ];
  const rolePermissionFields = [
    { name: 'rolId', label: 'Rol', type: 'select', numeric: true, required: true, options: roles.options, lockOnEdit: true },
    { name: 'permisoId', label: 'Permiso', type: 'select', numeric: true, required: true, options: permisos.options, lockOnEdit: true },
    { name: 'fechaAsignacion', label: 'Fecha de asignación', type: 'date', required: true },
  ];

  return (
    <div className="page">
      <PageHeader title="Asignaciones" subtitle="Relaciones entre usuarios, roles y permisos." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'usuarios-roles' ? (
          <CrudPage
            key="usuarios-roles"
            variant="section"
            title="Usuarios y roles"
            subtitle="Un usuario debe conservar al menos un rol y siempre debe quedar un administrador activo."
            entity={{ singular: 'asignación', female: true }}
            service={usuariosRolesService}
            columns={userRoleColumns}
            fields={userRoleFields}
            defaults={{ fechaAsignacion: todayISO() }}
          />
        ) : (
          <CrudPage
            key="roles-permisos"
            variant="section"
            title="Roles y permisos"
            subtitle="Un rol debe conservar al menos un permiso."
            entity={{ singular: 'asignación', female: true }}
            service={rolesPermisosService}
            columns={rolePermissionColumns}
            fields={rolePermissionFields}
            defaults={{ fechaAsignacion: todayISO() }}
          />
        )}
      </div>
    </div>
  );
}
