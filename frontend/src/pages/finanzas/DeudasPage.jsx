import CrudPage from '../../components/crud/CrudPage';
import { IconLink } from '../../components/ui/Button';
import { Badge, EnumBadge } from '../../components/ui/Feedback';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { deudasService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { dateOrderError, ownerField } from '../../utils/fields';
import { daysUntil, formatDate, formatMoney, todayISO } from '../../utils/format';
import { counterpart } from '../../utils/finance';

function validate(values) {
  return {
    contraparteNombre: !values.contraparteNombre?.trim() && !values.contraparteUsuarioId
      ? 'Indica el nombre de la contraparte o su id de usuario.'
      : null,
    contraparteUsuarioId: values.contraparteUsuarioId && Number(values.contraparteUsuarioId) === Number(values.usuarioId)
      ? 'La contraparte debe ser otra persona.'
      : null,
    fechaLimite: dateOrderError(values.fechaOrigen, values.fechaLimite, 'No puede ser anterior a la fecha de origen.'),
  };
}

function dueDate(deuda) {
  const days = daysUntil(deuda.fechaLimite);
  const overdue = deuda.estado === 'PENDIENTE' && days < 0;
  return (
    <span className="cell-stack">
      {formatDate(deuda.fechaLimite)}
      {overdue && <Badge tone="danger">Vencida</Badge>}
      {deuda.estado === 'PENDIENTE' && days >= 0 && days <= 7 && <Badge tone="warning">Vence en {days} d</Badge>}
    </span>
  );
}

/** CRUD de deudas (/api/deudas): lo que debes y lo que te deben. */
export default function DeudasPage() {
  useDocumentTitle('Deudas');
  const users = useUserOptions();

  const columns = [
    { key: 'contraparte', header: 'Contraparte', render: (d) => <strong>{counterpart(d)}</strong>, searchValue: counterpart },
    users.isAdmin && { key: 'usuarioId', header: 'Usuario', render: (d) => users.nameOf(d.usuarioId) },
    { key: 'tipo', header: 'Tipo', render: (d) => <EnumBadge type="tipoDeuda" value={d.tipo} /> },
    { key: 'montoOriginal', header: 'Monto original', align: 'right', render: (d) => formatMoney(d.montoOriginal) },
    { key: 'saldoPendiente', header: 'Saldo pendiente', align: 'right', render: (d) => <strong>{formatMoney(d.saldoPendiente)}</strong> },
    { key: 'fechaLimite', header: 'Fecha límite', render: dueDate },
    { key: 'estado', header: 'Estado', render: (d) => <EnumBadge type="estadoDeuda" value={d.estado} /> },
  ].filter(Boolean);

  const fields = [
    ownerField(users),
    { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: enumOptions('tipoDeuda') },
    { name: 'contraparteNombre', label: 'Nombre de la contraparte', maxLength: 150, placeholder: 'Ej. Compañero de clase' },
    { name: 'contraparteUsuarioId', label: 'Id de usuario de la contraparte (opcional)', type: 'number', min: 1, step: 1 },
    { name: 'montoOriginal', label: 'Monto original', type: 'money', required: true, positive: true },
    { name: 'fechaOrigen', label: 'Fecha de origen', type: 'date', required: true },
    { name: 'fechaLimite', label: 'Fecha límite', type: 'date', required: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 500 },
  ];

  return (
    <CrudPage
      title="Deudas"
      subtitle="Lleva el control de lo que debes y de lo que te deben. Abre una deuda para registrar abonos."
      entity={{ singular: 'deuda', female: true }}
      service={deudasService}
      columns={columns}
      fields={fields}
      validate={validate}
      defaults={{ usuarioId: users.currentUserId, tipo: 'POR_PAGAR', fechaOrigen: todayISO() }}
      rowActions={(deuda) => <IconLink to={`/deudas/${deuda.id}`} icon="eye" label="Ver abonos" />}
      emptyMessage="No tienes deudas registradas."
    />
  );
}
