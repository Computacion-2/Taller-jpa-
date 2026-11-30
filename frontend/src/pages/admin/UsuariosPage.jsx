import { useCallback, useState } from 'react';
import UserDialogs from '../../components/admin/UserDialogs';
import Button, { IconButton } from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import { Alert, Badge, EnumBadge } from '../../components/ui/Feedback';
import { PageHeader } from '../../components/ui/Layout';
import { useAuth } from '../../hooks/useAuth';
import { useCatalog } from '../../hooks/useCatalog';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../api/errors';
import { monedasService, rolesService, usuariosService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { formatDate } from '../../utils/format';

const PAGE_SIZE = 10;
const keyOf = (usuario) => usuario.id;
const monedaLabel = (moneda) => `${moneda.codigo} · ${moneda.nombre}`;

function FilterSelect({ label, value, onChange, options, allLabel }) {
  return (
    <label className="filters__item">
      <span>{label}</span>
      <select className="input input--sm" value={value} onChange={onChange}>
        <option value="">{allLabel}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

/**
 * Administracion de usuarios (/api/admin/usuarios) con busqueda, filtros y paginacion del servidor.
 * Las ventanas (crear, editar, roles, estado, contrasena, eliminar) viven en UserDialogs.
 */
export default function UsuariosPage() {
  useDocumentTitle('Usuarios');
  const { user: me } = useAuth();
  const monedas = useCatalog(monedasService, monedaLabel);
  const roles = useCatalog(rolesService);
  const [texto, setTexto] = useState('');
  const [rolId, setRolId] = useState('');
  const [estado, setEstado] = useState('');
  const [page, setPage] = useState(0);
  const [dialog, setDialog] = useState(null);
  const search = useDebounce(texto.trim());

  // Cada cambio de filtro o de pagina crea un fetcher nuevo y useFetch vuelve a consultar la API.
  const fetcher = useCallback(() => usuariosService.page({
    texto: search || undefined,
    rolId: rolId || undefined,
    estado: estado || undefined,
    page,
    size: PAGE_SIZE,
    sort: 'id',
  }), [search, rolId, estado, page]);
  const { data, loading, error, reload } = useFetch(fetcher);

  const changeFilter = (setter) => (event) => {
    setter(event.target.value);
    setPage(0);
  };

  const columns = [
    { key: 'nombreCompleto', header: 'Nombre', render: (u) => <strong>{u.nombreCompleto}{u.id === me.id && ' (tú)'}</strong> },
    { key: 'correo', header: 'Correo' },
    {
      key: 'rolIds',
      header: 'Roles',
      render: (u) => <div className="badge-list">{u.rolIds.map((id) => <Badge key={id} tone="primary">{roles.nameOf(id)}</Badge>)}</div>,
    },
    { key: 'estado', header: 'Estado', render: (u) => <EnumBadge type="estado" value={u.estado} /> },
    { key: 'fechaRegistro', header: 'Registro', render: (u) => formatDate(u.fechaRegistro) },
  ];

  const actions = (u) => (
    <div className="row-actions">
      <IconButton icon="edit" label="Editar" onClick={() => setDialog({ type: 'edit', user: u })} />
      <IconButton icon="shield" label="Gestionar roles" onClick={() => setDialog({ type: 'roles', user: u })} />
      <IconButton icon="toggle" label={u.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'} onClick={() => setDialog({ type: 'state', user: u })} />
      <IconButton icon="key" label="Restablecer contraseña" onClick={() => setDialog({ type: 'password', user: u })} />
      <IconButton icon="trash" label="Eliminar" variant="danger" disabled={u.id === me.id} onClick={() => setDialog({ type: 'delete', user: u })} />
    </div>
  );

  const toolbar = (
    <div className="filters">
      <label className="search">
        <span className="sr-only">Buscar usuarios</span>
        <input type="search" className="search__input" value={texto} onChange={changeFilter(setTexto)} placeholder="Buscar por nombre o correo..." />
      </label>
      <FilterSelect label="Rol" value={rolId} onChange={changeFilter(setRolId)} options={roles.options} allLabel="Todos" />
      <FilterSelect label="Estado" value={estado} onChange={changeFilter(setEstado)} options={enumOptions('estado')} allLabel="Todos" />
    </div>
  );

  return (
    <div className="page">
      <PageHeader
        title="Usuarios"
        subtitle="Gestiona las cuentas de acceso, sus roles y su estado."
        actions={<Button icon="plus" onClick={() => setDialog({ type: 'create' })}>Nuevo usuario</Button>}
      />
      {error && (
        <Alert tone="danger" action={<Button variant="secondary" size="sm" icon="refresh" onClick={reload}>Reintentar</Button>}>
          {getErrorMessage(error)}
        </Alert>
      )}
      <DataTable
        columns={columns}
        rows={data?.content ?? []}
        rowKey={keyOf}
        loading={loading}
        actions={actions}
        pageSize={PAGE_SIZE}
        searchable={false}
        toolbar={toolbar}
        emptyTitle="No se encontraron usuarios"
      />
      {data && data.totalPages > 1 && (
        <Pagination page={data.number} totalPages={data.totalPages} totalItems={data.totalElements} onChange={setPage} />
      )}
      {dialog && (
        <UserDialogs dialog={dialog} monedas={monedas} roles={roles} onClose={() => setDialog(null)} onChanged={reload} />
      )}
    </div>
  );
}
