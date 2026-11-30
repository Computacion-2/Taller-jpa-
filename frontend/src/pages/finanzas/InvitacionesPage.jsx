import { useState } from 'react';
import { Link } from 'react-router';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import { Alert, EnumBadge } from '../../components/ui/Feedback';
import { Card, PageHeader } from '../../components/ui/Layout';
import { useAuth } from '../../hooks/useAuth';
import { useCatalog } from '../../hooks/useCatalog';
import { useCrud } from '../../hooks/useCrud';
import { useToast } from '../../hooks/useToast';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../api/errors';
import { invitacionesService, planesService } from '../../api/services';
import { formatDate } from '../../utils/format';

const keyOf = (invitacion) => invitacion.id;

/**
 * Invitaciones a planes compartidos. El usuario acepta o rechaza las que recibe
 * (PUT /api/invitaciones-plan/{id}); al aceptar, el backend lo agrega como participante.
 */
export default function InvitacionesPage() {
  useDocumentTitle('Invitaciones');
  const { user, isAdmin } = useAuth();
  const users = useUserOptions();
  const toast = useToast();
  const planes = useCatalog(planesService);
  const { items, loading, error, update, reload } = useCrud(invitacionesService);
  const [answering, setAnswering] = useState(null);

  const received = items.filter((invitacion) => invitacion.usuarioInvitadoId === user.id);
  const others = items.filter((invitacion) => invitacion.usuarioInvitadoId !== user.id);

  const planName = (invitacion) => {
    const plan = planes.byId.get(invitacion.planId);
    return plan ? <Link to={`/planes/${plan.id}`} className="table__link">{plan.nombre}</Link> : invitacion.planNombre;
  };

  const answer = async (invitacion, estado) => {
    setAnswering(`${invitacion.id}-${estado}`);
    try {
      await update(invitacion, { planId: invitacion.planId, usuarioInvitadoId: invitacion.usuarioInvitadoId, estado });
      toast.success(estado === 'ACEPTADA' ? '¡Te uniste al plan de ahorro!' : 'Invitación rechazada.');
      planes.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAnswering(null);
    }
  };

  const baseColumns = [
    { key: 'planId', header: 'Plan', render: planName, searchValue: (i) => i.planNombre },
    { key: 'fechaInvitacion', header: 'Enviada', render: (i) => formatDate(i.fechaInvitacion) },
    { key: 'estado', header: 'Estado', render: (i) => <EnumBadge type="estadoInvitacion" value={i.estado} /> },
  ];

  const receivedColumns = [
    ...baseColumns.slice(0, 1),
    { key: 'usuarioInvitadorId', header: 'Te invitó', render: (i) => users.nameOf(i.usuarioInvitadorId, i.usuarioInvitadorNombre) },
    ...baseColumns.slice(1),
  ];

  const otherColumns = [
    ...baseColumns.slice(0, 1),
    { key: 'usuarioInvitadoId', header: 'Invitado', render: (i) => users.nameOf(i.usuarioInvitadoId, i.usuarioInvitadoNombre) },
    { key: 'fechaRespuesta', header: 'Respondida', render: (i) => formatDate(i.fechaRespuesta) },
    ...baseColumns.slice(1),
  ];

  const answerActions = (invitacion) => (invitacion.estado === 'PENDIENTE' ? (
    <div className="row-actions">
      <Button size="sm" icon="check" loading={answering === `${invitacion.id}-ACEPTADA`} disabled={Boolean(answering)} onClick={() => answer(invitacion, 'ACEPTADA')}>Aceptar</Button>
      <Button size="sm" variant="secondary" icon="x" loading={answering === `${invitacion.id}-RECHAZADA`} disabled={Boolean(answering)} onClick={() => answer(invitacion, 'RECHAZADA')}>Rechazar</Button>
    </div>
  ) : <span className="muted">Respondida el {formatDate(invitacion.fechaRespuesta)}</span>);

  return (
    <div className="page">
      <PageHeader title="Invitaciones" subtitle="Únete a planes de ahorro compartidos por otros estudiantes." />
      {error && (
        <Alert tone="danger" action={<Button variant="secondary" size="sm" icon="refresh" onClick={reload}>Reintentar</Button>}>
          {getErrorMessage(error)}
        </Alert>
      )}
      <Card title="Recibidas" subtitle="Invitaciones que otros te enviaron.">
        <DataTable
          columns={receivedColumns}
          rows={received}
          rowKey={keyOf}
          loading={loading}
          actions={answerActions}
          searchable={false}
          emptyTitle="No tienes invitaciones"
          emptyMessage="Cuando alguien te invite a un plan compartido aparecerá aquí."
        />
      </Card>
      <Card title={isAdmin ? 'Todas las demás invitaciones' : 'Enviadas por ti'} subtitle="Invitaciones de los planes que administras.">
        <DataTable
          columns={otherColumns}
          rows={others}
          rowKey={keyOf}
          loading={loading}
          searchable={false}
          emptyTitle="Sin invitaciones enviadas"
          emptyMessage="Invita a otros desde el detalle de un plan compartido."
        />
      </Card>
    </div>
  );
}
