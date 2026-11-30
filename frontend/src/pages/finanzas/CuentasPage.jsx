import CrudPage from '../../components/crud/CrudPage';
import { EnumBadge } from '../../components/ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { cuentasService, tiposCuentaService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { activeOptions, ownerField } from '../../utils/fields';
import { formatDate, formatMoney } from '../../utils/format';

/** CRUD de cuentas financieras (/api/cuentas). El saldo actual lo recalcula el backend. */
export default function CuentasPage() {
  useDocumentTitle('Cuentas');
  const users = useUserOptions();
  const tipos = useCatalog(tiposCuentaService);

  const columns = [
    { key: 'nombre', header: 'Cuenta', render: (cuenta) => <strong>{cuenta.nombre}</strong> },
    { key: 'tipoCuentaId', header: 'Tipo', render: (cuenta) => tipos.nameOf(cuenta.tipoCuentaId), searchValue: (cuenta) => tipos.nameOf(cuenta.tipoCuentaId) },
    users.isAdmin && { key: 'usuarioId', header: 'Titular', render: (cuenta) => users.nameOf(cuenta.usuarioId), searchValue: (cuenta) => users.nameOf(cuenta.usuarioId) },
    { key: 'saldoInicial', header: 'Saldo inicial', align: 'right', render: (cuenta) => formatMoney(cuenta.saldoInicial) },
    {
      key: 'saldoActual',
      header: 'Saldo actual',
      align: 'right',
      render: (cuenta) => <strong className={cuenta.saldoActual < 0 ? 'amount amount--out' : 'amount'}>{formatMoney(cuenta.saldoActual)}</strong>,
    },
    { key: 'estado', header: 'Estado', render: (cuenta) => <EnumBadge type="estadoCuenta" value={cuenta.estado} /> },
    { key: 'fechaCreacion', header: 'Creada', render: (cuenta) => formatDate(cuenta.fechaCreacion) },
  ].filter(Boolean);

  const fields = [
    ownerField(users, 'usuarioId', 'Titular'),
    { name: 'nombre', label: 'Nombre de la cuenta', required: true, maxLength: 100, placeholder: 'Ej. Ahorros, Nequi, Efectivo' },
    { name: 'tipoCuentaId', label: 'Tipo de cuenta', type: 'select', numeric: true, required: true, options: activeOptions(tipos.items) },
    { name: 'saldoInicial', label: 'Saldo inicial', type: 'money', required: true, min: 0, hint: 'El saldo actual se recalcula con cada movimiento.' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoCuenta') },
  ];

  return (
    <CrudPage
      title="Cuentas"
      subtitle={users.isAdmin ? 'Cuentas financieras de todos los usuarios.' : 'Tus cuentas de efectivo, bancos y billeteras digitales.'}
      entity={{ singular: 'cuenta', female: true }}
      service={cuentasService}
      columns={columns}
      fields={fields}
      defaults={{ usuarioId: users.currentUserId, saldoInicial: 0, estado: 'ACTIVA' }}
      emptyMessage="Crea tu primera cuenta para empezar a registrar movimientos."
    />
  );
}
