import { useState } from 'react';
import EntityForm from '../crud/EntityForm';
import ResetPasswordModal from './ResetPasswordModal';
import UserRolesModal from './UserRolesModal';
import Modal, { ConfirmDialog } from '../ui/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getErrorMessage } from '../../api/errors';
import { usuariosService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { toFormValues, toRequestBody } from '../../utils/formMapping';

function userFields(isEdit, monedas, roles) {
  return [
    { name: 'nombreCompleto', label: 'Nombre completo', required: true, maxLength: 150 },
    { name: 'correo', label: 'Correo', type: 'email', required: true, maxLength: 150 },
    {
      name: 'password', label: 'Contraseña inicial', type: 'password', required: true, minLength: 8, maxLength: 72,
      hidden: isEdit, exclude: isEdit, autoComplete: 'new-password',
    },
    { name: 'monedaId', label: 'Moneda', type: 'select', numeric: true, required: true, options: monedas.options },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estado'), hidden: !isEdit, exclude: !isEdit },
    { name: 'rolIds', label: 'Roles', type: 'checkboxes', numeric: true, required: true, options: roles.options },
  ];
}

function UserFormModal({ dialog, monedas, roles, onClose, onSaved }) {
  const toast = useToast();
  const { user: me, refreshProfile } = useAuth();
  const isEdit = dialog.type === 'edit';
  const fields = userFields(isEdit, monedas, roles);

  const save = async (values) => {
    const body = toRequestBody(fields, values);
    if (isEdit) {
      await usuariosService.update(dialog.user.id, body);
      if (dialog.user.id === me.id) {
        refreshProfile();
      }
    } else {
      await usuariosService.create(body);
    }
    toast.success(isEdit ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.');
    onSaved();
  };

  return (
    <Modal title={isEdit ? 'Editar usuario' : 'Nuevo usuario'} onClose={onClose} size="lg">
      <EntityForm
        fields={fields}
        initialValues={toFormValues(fields, dialog.user, { monedaId: 1, rolIds: [], estado: 'ACTIVO' })}
        onSubmit={save}
        onCancel={onClose}
        isEdit={isEdit}
        submitLabel={isEdit ? 'Guardar cambios' : 'Crear usuario'}
      />
    </Modal>
  );
}

/**
 * Ventanas de la pagina de usuarios segun dialog.type:
 * create | edit (formulario), roles, password, state (activar/desactivar) y delete.
 */
export default function UserDialogs({ dialog, monedas, roles, onClose, onChanged }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const done = () => {
    onClose();
    onChanged();
  };

  const run = async (action, message) => {
    setBusy(true);
    try {
      await action();
      toast.success(message);
      done();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (dialog.type === 'create' || dialog.type === 'edit') {
    return <UserFormModal dialog={dialog} monedas={monedas} roles={roles} onClose={onClose} onSaved={done} />;
  }
  if (dialog.type === 'roles') {
    return <UserRolesModal user={dialog.user} roles={roles.items} onClose={onClose} onUpdated={onChanged} />;
  }
  if (dialog.type === 'password') {
    return <ResetPasswordModal user={dialog.user} onClose={onClose} />;
  }
  const { user } = dialog;
  if (dialog.type === 'state') {
    const activate = user.estado !== 'ACTIVO';
    return (
      <ConfirmDialog
        title={activate ? 'Activar usuario' : 'Desactivar usuario'}
        message={activate
          ? `¿Activar a ${user.nombreCompleto}? Podrá volver a iniciar sesión.`
          : `¿Desactivar a ${user.nombreCompleto}? Su sesión dejará de funcionar de inmediato.`}
        confirmLabel={activate ? 'Activar' : 'Desactivar'}
        tone={activate ? 'primary' : 'danger'}
        loading={busy}
        onConfirm={() => run(() => usuariosService.changeState(user.id, activate ? 'ACTIVO' : 'INACTIVO'), 'Estado actualizado.')}
        onCancel={onClose}
      />
    );
  }
  return (
    <ConfirmDialog
      title="Eliminar usuario"
      message={`¿Eliminar a ${user.nombreCompleto}? Esta acción no se puede deshacer.`}
      loading={busy}
      onConfirm={() => run(() => usuariosService.remove(user.id), 'Usuario eliminado.')}
      onCancel={onClose}
    />
  );
}
