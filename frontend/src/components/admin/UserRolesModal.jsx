import { useState } from 'react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { Alert, Badge } from '../ui/Feedback';
import { useToast } from '../../hooks/useToast';
import { getErrorMessage } from '../../api/errors';
import { usuariosService } from '../../api/services';

/**
 * Asigna o retira roles uno a uno con POST/DELETE /api/admin/usuarios/{id}/roles/{rolId}.
 * El backend impide dejar al usuario sin roles o al sistema sin administradores.
 */
export default function UserRolesModal({ user, roles, onClose, onUpdated }) {
  const toast = useToast();
  const [current, setCurrent] = useState(new Set(user.rolIds));
  const [busyRole, setBusyRole] = useState(null);
  const [error, setError] = useState(null);

  const toggle = async (rol) => {
    setBusyRole(rol.id);
    setError(null);
    const assigned = current.has(rol.id);
    try {
      if (assigned) {
        await usuariosService.removeRole(user.id, rol.id);
      } else {
        await usuariosService.assignRole(user.id, rol.id);
      }
      const next = new Set(current);
      if (assigned) {
        next.delete(rol.id);
      } else {
        next.add(rol.id);
      }
      setCurrent(next);
      toast.success(assigned ? `Rol ${rol.nombre} retirado.` : `Rol ${rol.nombre} asignado.`);
      onUpdated();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <Modal title="Roles del usuario" description={`${user.nombreCompleto} · ${user.correo}`} onClose={onClose}>
      {error && <Alert tone="danger">{error}</Alert>}
      <ul className="list">
        {roles.map((rol) => {
          const assigned = current.has(rol.id);
          return (
            <li key={rol.id} className="list__item">
              <div>
                <strong>{rol.nombre}</strong>
                <span className="muted">{rol.descripcion || 'Sin descripción'}</span>
              </div>
              <div className="row-actions">
                {assigned && <Badge tone="success">Asignado</Badge>}
                <Button
                  size="sm"
                  variant={assigned ? 'danger' : 'secondary'}
                  icon={assigned ? 'x' : 'plus'}
                  loading={busyRole === rol.id}
                  disabled={busyRole !== null}
                  onClick={() => toggle(rol)}
                >
                  {assigned ? 'Retirar' : 'Asignar'}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="form__actions">
        <Button variant="secondary" onClick={onClose}>Cerrar</Button>
      </div>
    </Modal>
  );
}
