import EntityForm from '../crud/EntityForm';
import Modal from '../ui/Modal';
import { useToast } from '../../hooks/useToast';
import { usuariosService } from '../../api/services';

const FIELDS = [
  { name: 'nueva', label: 'Nueva contraseña', type: 'password', required: true, minLength: 8, maxLength: 72, full: true, autoComplete: 'new-password' },
  { name: 'confirmar', label: 'Confirmar contraseña', type: 'password', required: true, full: true, autoComplete: 'new-password' },
];

function validate(values) {
  return { confirmar: values.confirmar && values.confirmar !== values.nueva ? 'Las contraseñas no coinciden.' : null };
}

/** Restablece la contrasena de un usuario (PUT /api/admin/usuarios/{id}/password). */
export default function ResetPasswordModal({ user, onClose }) {
  const toast = useToast();
  const onSubmit = async (values) => {
    await usuariosService.resetPassword(user.id, values.nueva);
    toast.success(`Contraseña de ${user.nombreCompleto} restablecida.`);
    onClose();
  };
  return (
    <Modal title="Restablecer contraseña" description={`${user.nombreCompleto} · ${user.correo}`} onClose={onClose} size="sm">
      <EntityForm
        fields={FIELDS}
        initialValues={{ nueva: '', confirmar: '' }}
        validate={validate}
        onSubmit={onSubmit}
        onCancel={onClose}
        submitLabel="Restablecer"
      />
    </Modal>
  );
}
