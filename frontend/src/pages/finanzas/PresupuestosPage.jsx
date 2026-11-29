import { useMemo } from 'react';
import CrudPage from '../../components/crud/CrudPage';
import { ProgressBar } from '../../components/ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { categoriasService, cuentasService, movimientosService, presupuestosService } from '../../api/services';
import { categoryOptions, MONTH_OPTIONS, ownerField } from '../../utils/fields';
import { formatMoney, formatPeriod } from '../../utils/format';
import { spentOnBudget } from '../../utils/finance';

const movementLabel = (movimiento) => String(movimiento.id);

/** CRUD de presupuestos mensuales por categoria de gasto, con el avance calculado. */
export default function PresupuestosPage() {
  useDocumentTitle('Presupuestos');
  const users = useUserOptions();
  const categorias = useCatalog(categoriasService);
  const cuentas = useCatalog(cuentasService);
  const movimientos = useCatalog(movimientosService, movementLabel);
  const spent = useMemo(
    () => (presupuesto) => spentOnBudget(presupuesto, movimientos.items, cuentas.byId),
    [movimientos.items, cuentas.byId],
  );

  const columns = [
    { key: 'periodo', header: 'Periodo', render: (p) => <strong>{formatPeriod(p.anio, p.mes)}</strong>, searchValue: (p) => formatPeriod(p.anio, p.mes) },
    { key: 'categoriaId', header: 'Categoría', render: (p) => categorias.nameOf(p.categoriaId), searchValue: (p) => categorias.nameOf(p.categoriaId) },
    users.isAdmin && { key: 'usuarioId', header: 'Usuario', render: (p) => users.nameOf(p.usuarioId) },
    { key: 'montoLimite', header: 'Límite', align: 'right', render: (p) => formatMoney(p.montoLimite) },
    { key: 'gastado', header: 'Gastado', align: 'right', render: (p) => formatMoney(spent(p)) },
    { key: 'avance', header: 'Avance', render: (p) => <ProgressBar value={spent(p)} max={Number(p.montoLimite)} invert /> },
  ].filter(Boolean);

  const fields = [
    { ...ownerField(users), clears: ['categoriaId'] },
    {
      name: 'categoriaId', label: 'Categoría de gasto', type: 'select', numeric: true, required: true,
      options: (values) => categoryOptions(categorias.items, 'GASTO', values.usuarioId),
    },
    { name: 'mes', label: 'Mes', type: 'select', numeric: true, required: true, options: MONTH_OPTIONS },
    { name: 'anio', label: 'Año', type: 'number', required: true, min: 1900, max: 9999, step: 1 },
    { name: 'montoLimite', label: 'Monto límite', type: 'money', required: true, positive: true },
  ];

  const now = new Date();

  return (
    <CrudPage
      title="Presupuestos"
      subtitle="Define cuánto puedes gastar por categoría cada mes y sigue tu avance."
      entity={{ singular: 'presupuesto' }}
      service={presupuestosService}
      columns={columns}
      fields={fields}
      defaults={{ usuarioId: users.currentUserId, anio: now.getFullYear(), mes: now.getMonth() + 1 }}
      emptyMessage="Crea un presupuesto para controlar tus gastos del mes."
    />
  );
}
