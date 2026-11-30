import { useCallback } from 'react';
import CrudPage from '../crud/CrudPage';
import { EnumBadge } from '../ui/Feedback';
import { useAuth } from '../../hooks/useAuth';
import { useUserOptions } from '../../hooks/useUserOptions';
import { invitacionesService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { formatDate } from '../../utils/format';

/**
 * Invitaciones de un plan compartido (/api/invitaciones-plan). El propietario invita y
 * elimina invitaciones; solo el destinatario las acepta o rechaza (pagina Invitaciones).
 */
export default function InvitacionesSection({ plan, canManage }) {
  const { isAdmin } = useAuth();
  const users = useUserOptions();
  const filter = useCallback((invitacion) => invitacion.planId === plan.id, [plan.id]);
  const canDelete = () => canManage;
  const canEdit = () => isAdmin;

  const columns = [
    { key: 'usuarioInvitadoId', header: 'Invitado', render: (i) => <strong>{users.nameOf(i.usuarioInvitadoId, i.usuarioInvitadoNombre)}</strong> },
    { key: 'usuarioInvitadorId', header: 'Invitó', render: (i) => users.nameOf(i.usuarioInvitadorId, i.usuarioInvitadorNombre) },
    { key: 'fechaInvitacion', header: 'Enviada', render: (i) => formatDate(i.fechaInvitacion) },
    { key: 'fechaRespuesta', header: 'Respondida', render: (i) => formatDate(i.fechaRespuesta) },
    { key: 'estado', header: 'Estado', render: (i) => <EnumBadge type="estadoInvitacion" value={i.estado} /> },
  ];

  const fields = (item) => [
    { name: 'planId', label: 'Plan', type: 'number', hidden: true },
    {
      name: 'usuarioInvitadoId', label: 'Id del usuario a invitar', type: 'number', required: true, min: 1, step: 1, lockOnEdit: true,
      hint: 'Cada persona ve su id en Mi perfil.',
    },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoInvitacion'), hidden: !item },
  ];

  return (
    <CrudPage
      variant="section"
      title="Invitaciones"
      subtitle="Invita a otros estudiantes por su id de usuario. La invitación queda pendiente hasta que la respondan."
      entity={{ singular: 'invitación', female: true }}
      service={invitacionesService}
      columns={columns}
      fields={fields}
      filter={filter}
      defaults={{ planId: plan.id, estado: 'PENDIENTE' }}
      canCreate={canManage && plan.estado === 'ACTIVO'}
      canEdit={canEdit}
      canDelete={canDelete}
      emptyMessage="No se han enviado invitaciones para este plan."
    />
  );
}
