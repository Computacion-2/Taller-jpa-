import { useCallback, useState } from 'react';
import CrudPage from '../../components/crud/CrudPage';
import { EnumBadge } from '../../components/ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { categoriasService, cuentasService, movimientosService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { accountOptions, categoryOptions } from '../../utils/fields';
import { formatDate, formatMoney, todayISO } from '../../utils/format';

/** CRUD de movimientos (/api/movimientos). Cada ingreso o gasto actualiza el saldo de la cuenta. */
export default function MovimientosPage() {
  useDocumentTitle('Movimientos');
  const cuentas = useCatalog(cuentasService);
  const categorias = useCatalog(categoriasService);
  const [tipo, setTipo] = useState('');
  const [cuentaId, setCuentaId] = useState('');

  const filter = useCallback(
    (movimiento) => (!tipo || movimiento.tipo === tipo) && (!cuentaId || movimiento.cuentaId === Number(cuentaId)),
    [tipo, cuentaId],
  );

  const ownerOfAccount = (id) => cuentas.byId.get(Number(id))?.usuarioId;

  const columns = [
    { key: 'fechaMovimiento', header: 'Fecha', render: (m) => formatDate(m.fechaMovimiento) },
    { key: 'descripcion', header: 'Descripción', render: (m) => m.descripcion || '—' },
    { key: 'cuentaId', header: 'Cuenta', render: (m) => cuentas.nameOf(m.cuentaId), searchValue: (m) => cuentas.nameOf(m.cuentaId) },
    { key: 'categoriaId', header: 'Categoría', render: (m) => categorias.nameOf(m.categoriaId), searchValue: (m) => categorias.nameOf(m.categoriaId) },
    { key: 'tipo', header: 'Tipo', render: (m) => <EnumBadge type="tipoMovimiento" value={m.tipo} /> },
    {
      key: 'monto',
      header: 'Monto',
      align: 'right',
      render: (m) => (
        <strong className={m.tipo === 'GASTO' ? 'amount amount--out' : 'amount amount--in'}>
          {m.tipo === 'GASTO' ? '−' : '+'}{formatMoney(m.monto)}
        </strong>
      ),
    },
  ];

  const fields = [
    { name: 'cuentaId', label: 'Cuenta', type: 'select', numeric: true, required: true, options: accountOptions(cuentas.items), clears: ['categoriaId'] },
    { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: enumOptions('tipoMovimiento'), clears: ['categoriaId'] },
    {
      name: 'categoriaId',
      label: 'Categoría',
      type: 'select',
      numeric: true,
      required: true,
      options: (values) => categoryOptions(categorias.items, values.tipo, ownerOfAccount(values.cuentaId)),
      hint: 'Primero elige la cuenta y el tipo.',
    },
    { name: 'monto', label: 'Monto', type: 'money', required: true, positive: true },
    { name: 'fechaMovimiento', label: 'Fecha', type: 'date', required: true },
    { name: 'soporteUrl', label: 'Enlace al soporte', type: 'url', maxLength: 500, placeholder: 'https://...' },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 500 },
  ];

  const toolbar = (
    <div className="filters">
      <label className="filters__item">
        <span>Tipo</span>
        <select className="input input--sm" value={tipo} onChange={(event) => setTipo(event.target.value)}>
          <option value="">Todos</option>
          {enumOptions('tipoMovimiento').map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className="filters__item">
        <span>Cuenta</span>
        <select className="input input--sm" value={cuentaId} onChange={(event) => setCuentaId(event.target.value)}>
          <option value="">Todas</option>
          {cuentas.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  );

  return (
    <CrudPage
      title="Movimientos"
      subtitle="Ingresos y gastos registrados en tus cuentas."
      entity={{ singular: 'movimiento' }}
      service={movimientosService}
      columns={columns}
      fields={fields}
      defaults={{ tipo: 'GASTO', fechaMovimiento: todayISO() }}
      filter={filter}
      toolbar={toolbar}
      onChange={cuentas.reload}
      emptyMessage="Registra un ingreso o un gasto para verlo aquí."
    />
  );
}
