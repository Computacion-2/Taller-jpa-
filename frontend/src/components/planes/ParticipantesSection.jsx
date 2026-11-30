import { useCallback } from 'react';
import CrudPage from '../crud/CrudPage';
import { EnumBadge } from '../ui/Feedback';
import { useUserOptions } from '../../hooks/useUserOptions';
import { participacionesService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { ownerField } from '../../utils/fields';
import { formatDate, formatMoney, todayISO } from '../../utils/format';

/**
 * Participantes de un plan (/api/participaciones-plan, clave compuesta planId/usuarioId).
 * Solo el propietario (o un administrador) los gestiona. El propietario unicamente se registra
 * a si mismo: las demas personas entran al aceptar una invitacion.
 */
export default function ParticipantesSection({ plan, canManage }) {
  const users = useUserOptions();
  const filter = useCallback((participacion) => participacion.planId === plan.id, [plan.id]);
  const manage = () => canManage;
  const isOwner = plan.propietarioId === users.currentUserId;
  const canCreate = (rows) => canManage && plan.estado === 'ACTIVO'
    && (users.isAdmin || (isOwner && !rows.some((p) => p.usuarioId === users.currentUserId)));

  const columns = [
    { key: 'usuarioId', header: 'Participante', render: (p) => <strong>{users.nameOf(p.usuarioId, p.usuarioNombre)}</strong> },
    { key: 'metaIndividual', header: 'Meta individual', align: 'right', render: (p) => formatMoney(p.metaIndividual) },
    { key: 'fechaAceptacion', header: 'Se unió', render: (p) => formatDate(p.fechaAceptacion) },
    { key: 'estado', header: 'Estado', render: (p) => <EnumBadge type="estadoParticipacion" value={p.estado} /> },
  ];

  const fields = [
    { name: 'planId', label: 'Plan', type: 'number', hidden: true },
    ownerField(users, 'usuarioId', 'Participante'),
    { name: 'metaIndividual', label: 'Meta individual (opcional)', type: 'money', positive: true },
    { name: 'fechaAceptacion', label: 'Fecha de aceptación', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoParticipacion') },
  ];

  return (
    <CrudPage
      variant="section"
      title="Participantes"
      subtitle={isOwner
        ? 'Regístrate para fijar tu meta. A los demás invítalos desde Invitaciones. Para retirar a alguien, primero deben retirarse sus aportes activos.'
        : 'Personas que ahorran en este plan.'}
      entity={users.isAdmin ? { singular: 'participante' } : { singular: 'participación', female: true }}
      service={participacionesService}
      columns={columns}
      fields={fields}
      filter={filter}
      defaults={{ planId: plan.id, usuarioId: users.currentUserId, fechaAceptacion: todayISO(), estado: 'ACTIVO' }}
      canCreate={canCreate}
      canEdit={manage}
      canDelete={manage}
      emptyMessage="El plan aún no tiene participantes registrados."
    />
  );
}
