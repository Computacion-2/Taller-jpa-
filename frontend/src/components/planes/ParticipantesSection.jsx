import { useCallback } from 'react';
import CrudPage from '../crud/CrudPage';
import { EnumBadge } from '../ui/Feedback';
import { useUserOptions } from '../../hooks/useUserOptions';
import { participacionesService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { formatDate, formatMoney } from '../../utils/format';

/**
 * Participantes de un plan (/api/participaciones-plan, clave compuesta planId/usuarioId).
 * Solo el propietario (o un administrador) los gestiona.
 */
export default function ParticipantesSection({ plan, canManage }) {
  const users = useUserOptions();
  const filter = useCallback((participacion) => participacion.planId === plan.id, [plan.id]);
  const manage = () => canManage;

  const columns = [
    { key: 'usuarioId', header: 'Participante', render: (p) => <strong>{users.nameOf(p.usuarioId)}</strong> },
    { key: 'metaIndividual', header: 'Meta individual', align: 'right', render: (p) => formatMoney(p.metaIndividual) },
    { key: 'fechaAceptacion', header: 'Se unió', render: (p) => formatDate(p.fechaAceptacion) },
    { key: 'estado', header: 'Estado', render: (p) => <EnumBadge type="estadoParticipacion" value={p.estado} /> },
  ];

  const fields = [
    { name: 'planId', label: 'Plan', type: 'number', hidden: true },
    {
      name: 'usuarioId', label: 'Id del usuario', type: 'number', required: true, min: 1, step: 1, lockOnEdit: true,
      hint: plan.tipo === 'INDIVIDUAL' ? 'En un plan individual solo participa el propietario.' : 'Identificador del estudiante que participa.',
    },
    { name: 'metaIndividual', label: 'Meta individual (opcional)', type: 'money', positive: true },
    { name: 'fechaAceptacion', label: 'Fecha de aceptación', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoParticipacion') },
  ];

  return (
    <CrudPage
      variant="section"
      title="Participantes"
      subtitle="Personas que ahorran en este plan. Para retirar a alguien, primero deben retirarse sus aportes activos."
      entity={{ singular: 'participante' }}
      service={participacionesService}
      columns={columns}
      fields={fields}
      filter={filter}
      defaults={{ planId: plan.id, estado: 'ACTIVO' }}
      canCreate={canManage && plan.estado === 'ACTIVO'}
      canEdit={manage}
      canDelete={manage}
      emptyMessage="El plan aún no tiene participantes registrados."
    />
  );
}
