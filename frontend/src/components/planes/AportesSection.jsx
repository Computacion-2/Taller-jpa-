import { useCallback } from 'react';
import CrudPage from '../crud/CrudPage';
import { EnumBadge } from '../ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useUserOptions } from '../../hooks/useUserOptions';
import { aportesService, cuentasService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { accountOptions, ownerField } from '../../utils/fields';
import { formatDate, formatMoney, todayISO } from '../../utils/format';

/** Aportes de un plan (/api/aportes-plan). Cada participante registra los suyos. */
export default function AportesSection({ plan, onChange }) {
  const users = useUserOptions();
  const cuentas = useCatalog(cuentasService);
  const filter = useCallback((aporte) => aporte.planId === plan.id, [plan.id]);
  const isMine = (aporte) => users.isAdmin || aporte.usuarioId === users.currentUserId;

  const columns = [
    { key: 'fechaAporte', header: 'Fecha', render: (a) => formatDate(a.fechaAporte) },
    { key: 'usuarioId', header: 'Aportante', render: (a) => users.nameOf(a.usuarioId, a.usuarioNombre) },
    { key: 'cuentaId', header: 'Cuenta', render: (a) => (isMine(a) ? cuentas.nameOf(a.cuentaId) : 'Privada') },
    { key: 'monto', header: 'Monto', align: 'right', render: (a) => <strong className="amount amount--in">{formatMoney(a.monto)}</strong> },
    { key: 'estado', header: 'Estado', render: (a) => <EnumBadge type="estadoAporte" value={a.estado} /> },
  ];

  const fields = [
    { name: 'planId', label: 'Plan', type: 'number', hidden: true },
    { ...ownerField(users, 'usuarioId', 'Aportante'), clears: ['cuentaId'] },
    {
      name: 'cuentaId', label: 'Cuenta de origen', type: 'select', numeric: true, required: true,
      options: (values) => accountOptions(cuentas.items, values.usuarioId),
    },
    { name: 'monto', label: 'Monto', type: 'money', required: true, positive: true },
    { name: 'fechaAporte', label: 'Fecha', type: 'date', required: true },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoAporte') },
  ];

  return (
    <CrudPage
      variant="section"
      title="Aportes"
      subtitle="Dinero que cada participante ha destinado al plan."
      entity={{ singular: 'aporte' }}
      service={aportesService}
      columns={columns}
      fields={fields}
      filter={filter}
      defaults={{ planId: plan.id, usuarioId: users.currentUserId, fechaAporte: todayISO(), estado: 'ACTIVO' }}
      canCreate={plan.estado === 'ACTIVO'}
      canEdit={isMine}
      canDelete={isMine}
      onChange={onChange}
      emptyMessage="Todavía no hay aportes en este plan."
    />
  );
}
