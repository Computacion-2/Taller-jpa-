import { useCallback } from 'react';
import { useParams } from 'react-router';
import CrudPage from '../../components/crud/CrudPage';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState, EnumBadge, ProgressBar } from '../../components/ui/Feedback';
import { PageHeader, StatCard } from '../../components/ui/Layout';
import { FullPageLoader } from '../../components/ui/Spinner';
import { useFetch } from '../../hooks/useFetch';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../api/errors';
import { abonosService, deudasService } from '../../api/services';
import { enumLabel } from '../../utils/enums';
import { dateOrderError } from '../../utils/fields';
import { formatDate, formatMoney, todayISO } from '../../utils/format';
import { counterpart } from '../../utils/finance';

/** Detalle de una deuda y CRUD de sus abonos (/api/abonos-deuda). */
export default function DeudaDetallePage() {
  const { id } = useParams();
  const deudaId = Number(id);
  const fetcher = useCallback(() => deudasService.get(deudaId), [deudaId]);
  const { data: deuda, loading, error, reload } = useFetch(fetcher);
  const filter = useCallback((abono) => abono.deudaId === deudaId, [deudaId]);
  useDocumentTitle(deuda ? `Deuda con ${counterpart(deuda)}` : 'Deuda');

  if (loading && !deuda) {
    return <FullPageLoader message="Cargando deuda..." />;
  }
  if (error) {
    return (
      <EmptyState
        icon="alert"
        title="No se pudo abrir la deuda"
        message={getErrorMessage(error)}
        action={<ButtonLink to="/deudas" icon="arrowLeft">Volver a deudas</ButtonLink>}
      />
    );
  }

  const paid = Number(deuda.montoOriginal) - Number(deuda.saldoPendiente);
  // El tope del abono (saldo pendiente) lo valida el backend, porque al editar depende del abono anterior.
  const validate = (values) => ({
    fechaAbono: dateOrderError(deuda.fechaOrigen, values.fechaAbono, 'No puede ser anterior al origen de la deuda.'),
  });

  const columns = [
    { key: 'fechaAbono', header: 'Fecha', render: (a) => formatDate(a.fechaAbono) },
    { key: 'descripcion', header: 'Descripción', render: (a) => a.descripcion || '—' },
    { key: 'monto', header: 'Monto', align: 'right', render: (a) => <strong className="amount amount--in">{formatMoney(a.monto)}</strong> },
  ];

  const fields = [
    { name: 'deudaId', label: 'Deuda', type: 'number', hidden: true },
    { name: 'monto', label: 'Monto del abono', type: 'money', required: true, positive: true, hint: `Saldo pendiente: ${formatMoney(deuda.saldoPendiente)}` },
    { name: 'fechaAbono', label: 'Fecha del abono', type: 'date', required: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 300 },
  ];

  return (
    <div className="page">
      <PageHeader
        back={{ to: '/deudas', label: 'Deudas' }}
        title={`${enumLabel('tipoDeuda', deuda.tipo)} · ${counterpart(deuda)}`}
        subtitle={deuda.descripcion || `Deuda originada el ${formatDate(deuda.fechaOrigen)}.`}
        actions={<EnumBadge type="estadoDeuda" value={deuda.estado} />}
      />
      <div className="stats-grid">
        <StatCard label="Monto original" value={formatMoney(deuda.montoOriginal)} icon="debt" />
        <StatCard label="Abonado" value={formatMoney(paid)} icon="check" tone="success" />
        <StatCard label="Saldo pendiente" value={formatMoney(deuda.saldoPendiente)} icon="alert" tone="warning" />
        <StatCard label="Fecha límite" value={formatDate(deuda.fechaLimite)} icon="calendar" tone="info" />
      </div>
      <div className="card card__body">
        <ProgressBar value={paid} max={Number(deuda.montoOriginal)} label="Porcentaje pagado" />
      </div>
      <CrudPage
        variant="section"
        title="Abonos"
        subtitle="Cada abono reduce el saldo pendiente; al llegar a cero la deuda queda saldada."
        entity={{ singular: 'abono' }}
        service={abonosService}
        columns={columns}
        fields={fields}
        validate={validate}
        filter={filter}
        defaults={{ deudaId, fechaAbono: todayISO() }}
        canCreate={deuda.estado === 'PENDIENTE'}
        onChange={reload}
        emptyMessage="Aún no hay abonos para esta deuda."
      />
    </div>
  );
}
