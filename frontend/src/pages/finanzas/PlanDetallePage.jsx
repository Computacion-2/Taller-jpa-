import { useCallback, useState } from 'react';
import { useParams } from 'react-router';
import AportesSection from '../../components/planes/AportesSection';
import InvitacionesSection from '../../components/planes/InvitacionesSection';
import ParticipantesSection from '../../components/planes/ParticipantesSection';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState, EnumBadge, ProgressBar } from '../../components/ui/Feedback';
import { PageHeader, StatCard, Tabs } from '../../components/ui/Layout';
import { FullPageLoader } from '../../components/ui/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../api/errors';
import { aportesService, planesService } from '../../api/services';
import { daysUntil, formatDate, formatMoney } from '../../utils/format';
import { savedOnPlan } from '../../utils/finance';

/** Detalle de un plan de ahorro con pestañas de aportes, participantes e invitaciones. */
export default function PlanDetallePage() {
  const { id } = useParams();
  const planId = Number(id);
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState('aportes');

  const fetcher = useCallback(
    () => Promise.all([planesService.get(planId), aportesService.list()])
      .then(([plan, aportes]) => ({ plan, saved: savedOnPlan(planId, aportes) })),
    [planId],
  );
  const { data, loading, error, reload } = useFetch(fetcher);
  useDocumentTitle(data ? data.plan.nombre : 'Plan de ahorro');

  if (loading && !data) {
    return <FullPageLoader message="Cargando plan..." />;
  }
  if (error) {
    return (
      <EmptyState
        icon="alert"
        title="No se pudo abrir el plan"
        message={getErrorMessage(error)}
        action={<ButtonLink to="/planes" icon="arrowLeft">Volver a planes</ButtonLink>}
      />
    );
  }

  const { plan, saved } = data;
  const canManage = isAdmin || plan.propietarioId === user.id;
  const remainingDays = daysUntil(plan.fechaObjetivo);
  const tabs = [
    { id: 'aportes', label: 'Aportes', icon: 'coin' },
    { id: 'participantes', label: 'Participantes', icon: 'users' },
    plan.tipo === 'COMPARTIDO' && { id: 'invitaciones', label: 'Invitaciones', icon: 'mail' },
  ].filter(Boolean);

  return (
    <div className="page">
      <PageHeader
        back={{ to: '/planes', label: 'Planes de ahorro' }}
        title={plan.nombre}
        subtitle={plan.descripcion || 'Plan de ahorro'}
        actions={(
          <>
            <EnumBadge type="tipoPlan" value={plan.tipo} />
            <EnumBadge type="estadoPlan" value={plan.estado} />
          </>
        )}
      />
      <div className="stats-grid">
        <StatCard label="Meta" value={formatMoney(plan.montoObjetivo)} icon="piggy" />
        <StatCard label="Ahorrado" value={formatMoney(saved)} icon="trendUp" tone="success" />
        <StatCard label="Falta" value={formatMoney(Math.max(0, plan.montoObjetivo - saved))} icon="coin" tone="warning" />
        <StatCard
          label="Fecha objetivo"
          value={formatDate(plan.fechaObjetivo)}
          hint={remainingDays >= 0 ? `Faltan ${remainingDays} días` : 'La fecha ya pasó'}
          icon="calendar"
          tone="info"
        />
      </div>
      <div className="card card__body">
        <ProgressBar value={saved} max={Number(plan.montoObjetivo)} label="Avance de la meta" />
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <div role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'aportes' && <AportesSection plan={plan} onChange={reload} />}
        {tab === 'participantes' && <ParticipantesSection plan={plan} canManage={canManage} />}
        {tab === 'invitaciones' && <InvitacionesSection plan={plan} canManage={canManage} />}
      </div>
    </div>
  );
}
