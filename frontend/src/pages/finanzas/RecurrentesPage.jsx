import CrudPage from '../../components/crud/CrudPage';
import { EnumBadge } from '../../components/ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { categoriasService, cuentasService, recurrentesService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { accountOptions, categoryOptions, dateOrderError, ownerField } from '../../utils/fields';
import { formatDate, formatMoney, todayISO } from '../../utils/format';

function validate(values) {
  return {
    proximaOcurrencia: dateOrderError(values.fechaInicio, values.proximaOcurrencia, 'No puede ser anterior a la fecha de inicio.')
      || dateOrderError(values.proximaOcurrencia, values.fechaCorte, 'No puede ser posterior a la fecha de corte.'),
    fechaCorte: dateOrderError(values.fechaInicio, values.fechaCorte, 'No puede ser anterior a la fecha de inicio.'),
  };
}

/** CRUD de movimientos recurrentes (/api/movimientos-recurrentes): pagos o ingresos periodicos. */
export default function RecurrentesPage() {
  useDocumentTitle('Movimientos recurrentes');
  const users = useUserOptions();
  const cuentas = useCatalog(cuentasService);
  const categorias = useCatalog(categoriasService);

  const columns = [
    { key: 'descripcion', header: 'Descripción', render: (r) => <strong>{r.descripcion || categorias.nameOf(r.categoriaId)}</strong> },
    users.isAdmin && { key: 'usuarioId', header: 'Usuario', render: (r) => users.nameOf(r.usuarioId) },
    { key: 'cuentaId', header: 'Cuenta', render: (r) => cuentas.nameOf(r.cuentaId), searchValue: (r) => cuentas.nameOf(r.cuentaId) },
    { key: 'categoriaId', header: 'Categoría', render: (r) => categorias.nameOf(r.categoriaId), searchValue: (r) => categorias.nameOf(r.categoriaId) },
    { key: 'tipo', header: 'Tipo', render: (r) => <EnumBadge type="tipoMovimiento" value={r.tipo} /> },
    { key: 'monto', header: 'Monto', align: 'right', render: (r) => formatMoney(r.monto) },
    { key: 'periodicidad', header: 'Frecuencia', render: (r) => <EnumBadge type="periodicidad" value={r.periodicidad} /> },
    { key: 'proximaOcurrencia', header: 'Próxima', render: (r) => formatDate(r.proximaOcurrencia) },
    { key: 'estado', header: 'Estado', render: (r) => <EnumBadge type="estadoRecurrente" value={r.estado} /> },
  ].filter(Boolean);

  const fields = [
    { ...ownerField(users), clears: ['cuentaId', 'categoriaId'] },
    {
      name: 'cuentaId', label: 'Cuenta', type: 'select', numeric: true, required: true,
      options: (values) => accountOptions(cuentas.items, values.usuarioId),
    },
    { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: enumOptions('tipoMovimiento'), clears: ['categoriaId'] },
    {
      name: 'categoriaId', label: 'Categoría', type: 'select', numeric: true, required: true,
      options: (values) => categoryOptions(categorias.items, values.tipo, values.usuarioId),
    },
    { name: 'monto', label: 'Monto', type: 'money', required: true, positive: true },
    { name: 'periodicidad', label: 'Periodicidad', type: 'select', required: true, options: enumOptions('periodicidad') },
    { name: 'fechaInicio', label: 'Fecha de inicio', type: 'date', required: true },
    { name: 'proximaOcurrencia', label: 'Próxima ocurrencia', type: 'date', required: true },
    { name: 'fechaCorte', label: 'Fecha de corte (opcional)', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoRecurrente') },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 500 },
  ];

  return (
    <CrudPage
      title="Movimientos recurrentes"
      subtitle="Arriendo, transporte, mesada... todo lo que se repite cada semana, quincena o mes."
      entity={{ singular: 'movimiento recurrente' }}
      service={recurrentesService}
      columns={columns}
      fields={fields}
      validate={validate}
      defaults={{
        usuarioId: users.currentUserId, tipo: 'GASTO', periodicidad: 'MENSUAL', estado: 'ACTIVO',
        fechaInicio: todayISO(), proximaOcurrencia: todayISO(),
      }}
      emptyMessage="Programa un movimiento que se repita periódicamente."
    />
  );
}
