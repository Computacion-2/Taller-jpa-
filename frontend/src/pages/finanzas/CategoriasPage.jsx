import CrudPage from '../../components/crud/CrudPage';
import { Badge, EnumBadge } from '../../components/ui/Feedback';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { categoriasService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { formatDate } from '../../utils/format';

/**
 * CRUD de categorias (/api/categorias). Las categorias sin usuario son compartidas y solo
 * el administrador las crea o modifica; cada usuario gestiona sus categorias personales.
 */
export default function CategoriasPage() {
  useDocumentTitle('Categorías');
  const users = useUserOptions();
  const isMine = (categoria) => users.isAdmin || categoria.usuarioId === users.currentUserId;

  const scope = (categoria) => {
    if (categoria.usuarioId === null) {
      return <Badge tone="info">Compartida</Badge>;
    }
    return users.isAdmin ? users.nameOf(categoria.usuarioId) : <Badge tone="primary">Personal</Badge>;
  };

  const columns = [
    { key: 'nombre', header: 'Nombre', render: (c) => <strong>{c.nombre}</strong> },
    { key: 'tipo', header: 'Tipo', render: (c) => <EnumBadge type="tipoMovimiento" value={c.tipo} /> },
    { key: 'usuarioId', header: 'Alcance', render: scope, searchValue: (c) => (c.usuarioId === null ? 'compartida' : 'personal') },
    { key: 'descripcion', header: 'Descripción', render: (c) => c.descripcion || '—' },
    { key: 'estado', header: 'Estado', render: (c) => <EnumBadge type="estado" value={c.estado} /> },
    { key: 'fechaCreacion', header: 'Creada', render: (c) => formatDate(c.fechaCreacion) },
  ];

  const fields = [
    {
      name: 'usuarioId',
      label: 'Propietario',
      type: 'select',
      numeric: true,
      placeholder: 'Compartida (todos los usuarios)',
      options: users.options,
      hidden: !users.isAdmin,
      lockOnEdit: true,
    },
    { name: 'nombre', label: 'Nombre', required: true, maxLength: 100 },
    { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: enumOptions('tipoMovimiento') },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estado') },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 200 },
  ];

  return (
    <CrudPage
      title="Categorías"
      subtitle="Clasifica tus ingresos y gastos. Las categorías compartidas están disponibles para todos."
      entity={{ singular: 'categoría', female: true }}
      service={categoriasService}
      columns={columns}
      fields={fields}
      defaults={{ usuarioId: users.isAdmin ? '' : users.currentUserId, tipo: 'GASTO', estado: 'ACTIVO' }}
      canEdit={isMine}
      canDelete={isMine}
    />
  );
}
