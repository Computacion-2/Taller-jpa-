import { Link } from 'react-router';
import AuthLayout from '../components/layout/AuthLayout';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import FormControl from '../components/ui/FormControl';
import PasswordInput from '../components/ui/PasswordInput';
import { Alert } from '../components/ui/Feedback';
import { useAuth } from '../hooks/useAuth';
import { useCatalog } from '../hooks/useCatalog';
import { useForm } from '../hooks/useForm';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { monedasService } from '../api/services';
import { validateFields } from '../utils/validation';

const monedaLabel = (moneda) => `${moneda.codigo} · ${moneda.nombre}`;

const FIELDS = [
  { name: 'nombreCompleto', label: 'Nombre completo', required: true, maxLength: 150, autoComplete: 'name' },
  { name: 'correo', label: 'Correo', type: 'email', required: true, maxLength: 150, autoComplete: 'email' },
  { name: 'password', label: 'Contraseña', required: true, minLength: 8, maxLength: 72 },
  { name: 'confirmar', label: 'Confirmar contraseña', required: true },
  { name: 'monedaId', label: 'Moneda principal', type: 'select', required: true },
];

function validate(values) {
  const errors = validateFields(FIELDS, values);
  if (values.confirmar && values.confirmar !== values.password) {
    errors.confirmar = 'Las contraseñas no coinciden.';
  }
  return errors;
}

export default function RegisterPage() {
  useDocumentTitle('Crear cuenta');
  const { register } = useAuth();
  const toast = useToast();
  const monedas = useCatalog(monedasService, monedaLabel);
  const form = useForm({ nombreCompleto: '', correo: '', password: '', confirmar: '', monedaId: '1' }, validate);
  const [nameField, emailField, , , monedaField] = FIELDS;

  const onSubmit = async (values) => {
    await register({
      nombreCompleto: values.nombreCompleto.trim(),
      correo: values.correo.trim(),
      password: values.password,
      monedaId: Number(values.monedaId),
    });
    // Con la sesion iniciada, PublicOnlyRoute lleva al usuario al inicio.
    toast.success('¡Tu cuenta fue creada! Ya puedes gestionar tus finanzas.');
  };

  const control = (field) => (
    <FormControl field={field} value={form.values[field.name]} values={form.values} onChange={form.setFieldValue} error={form.errors[field.name]} />
  );

  return (
    <AuthLayout
      title="Crear cuenta"
      subtitle="Regístrate para empezar a organizar tus finanzas."
      footer={<p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>}
    >
      {form.formError && <Alert tone="danger">{form.formError}</Alert>}
      <form className="form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <Field id="field-nombreCompleto" label={nameField.label} error={form.errors.nombreCompleto} required full>{control(nameField)}</Field>
        <Field id="field-correo" label={emailField.label} error={form.errors.correo} required full>{control(emailField)}</Field>
        <Field id="password" label="Contraseña" error={form.errors.password} hint="Entre 8 y 72 caracteres." required full>
          <PasswordInput id="password" name="password" value={form.values.password} onChange={form.handleChange} error={form.errors.password} autoComplete="new-password" />
        </Field>
        <Field id="confirmar" label="Confirmar contraseña" error={form.errors.confirmar} required full>
          <PasswordInput id="confirmar" name="confirmar" value={form.values.confirmar} onChange={form.handleChange} error={form.errors.confirmar} autoComplete="new-password" />
        </Field>
        <Field id="field-monedaId" label={monedaField.label} error={form.errors.monedaId} required full>
          {control({ ...monedaField, options: monedas.options, disabled: monedas.loading })}
        </Field>
        <Button type="submit" icon="check" loading={form.submitting} className="btn--block">Crear cuenta</Button>
      </form>
    </AuthLayout>
  );
}
