import { Link } from 'react-router';
import CrudPage from '../../components/crud/CrudPage';
import { IconLink } from '../../components/ui/Button';
import { EnumBadge, ProgressBar } from '../../components/ui/Feedback';
import { useCatalog } from '../../hooks/useCatalog';
import { useUserOptions } from '../../hooks/useUserOptions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { aportesService, planesService } from '../../api/services';
import { enumOptions } from '../../utils/enums';
import { ownerField } from '../../utils/fields';
import { formatDate, formatMoney } from '../../utils/format';
import { savedOnPlan } from '../../utils/finance';

const aporteLabel = (aporte) => String(aporte.id);

/** CRUD de planes de ahorro (/api/planes-ahorro). Solo el propietario edita o elimina su plan. */
export default function PlanesPage() {
  useDocumentTitle('Planes de ahorro');
  const users = useUserOptions();
  const aportes = useCatalog(aportesService, aporteLabel);
  const isOwner = (plan) => users.isAdmin || plan.propietarioId === users.currentUserId;

  const columns = [
    { key: 'nombre', header: 'Plan', render: (p) => <Link to={`/planes/${p.id}`} className="table__link">{p.nombre}</Link> },
    { key: 'tipo', header: 'Tipo', render: (p) => <EnumBadge type="tipoPlan" value={p.tipo} /> },
    { key: 'propietarioId', header: 'Propietario', render: (p) => users.nameOf(p.propietarioId, p.propietarioNombre), searchValue: (p) => users.nameOf(p.propietarioId, p.propietarioNombre) },
    { key: 'montoObjetivo', header: 'Objetivo', align: 'right', render: (p) => formatMoney(p.montoObjetivo) },
    {
      key: 'avance',
      header: 'Ahorrado',
      render: (p) => (
        <div className="cell-stack">
          <span>{formatMoney(savedOnPlan(p.id, aportes.items))}</span>
          <ProgressBar value={savedOnPlan(p.id, aportes.items)} max={Number(p.montoObjetivo)} />
        </div>
      ),
    },
    { key: 'fechaObjetivo', header: 'Fecha objetivo', render: (p) => formatDate(p.fechaObjetivo) },
    { key: 'estado', header: 'Estado', render: (p) => <EnumBadge type="estadoPlan" value={p.estado} /> },
  ];

  const fields = [
    ownerField(users, 'propietarioId', 'Propietario'),
    { name: 'nombre', label: 'Nombre del plan', required: true, maxLength: 150, placeholder: 'Ej. Viaje de fin de semestre' },
    { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: enumOptions('tipoPlan'), hint: 'Los planes compartidos admiten invitaciones.' },
    { name: 'montoObjetivo', label: 'Monto objetivo', type: 'money', required: true, positive: true },
    { name: 'fechaObjetivo', label: 'Fecha objetivo', type: 'date', required: true },
    { name: 'estado', label: 'Estado', type: 'select', required: true, options: enumOptions('estadoPlan') },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 500 },
  ];

  return (
    <CrudPage
      title="Planes de ahorro"
      subtitle="Metas de ahorro individuales o compartidas con otros estudiantes."
      entity={{ singular: 'plan de ahorro' }}
      service={planesService}
      columns={columns}
      fields={fields}
      defaults={{ propietarioId: users.currentUserId, tipo: 'INDIVIDUAL', estado: 'ACTIVO' }}
      canEdit={isOwner}
      canDelete={isOwner}
      rowActions={(plan) => <IconLink to={`/planes/${plan.id}`} icon="eye" label="Ver detalle" />}
      onChange={aportes.reload}
      emptyMessage="Crea un plan para empezar a ahorrar con una meta."
    />
  );
}
