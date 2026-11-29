import { Link } from 'react-router';
import AuthLayout from '../components/layout/AuthLayout';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import PasswordInput from '../components/ui/PasswordInput';
import { Alert } from '../components/ui/Feedback';
import { useAuth } from '../hooks/useAuth';
import { useForm } from '../hooks/useForm';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { validateFields } from '../utils/validation';

const FIELDS = [
  { name: 'correo', type: 'email', required: true },
  { name: 'password', required: true },
];

// Cuentas del perfil demo del backend (data-demo.sql).
const DEMO_ACCOUNTS = [
  { label: 'Administrador', correo: 'admin@u.icesi.edu.co' },
  { label: 'Estudiante', correo: 'estudiante@u.icesi.edu.co' },
];
const DEMO_PASSWORD = 'Demo2026!';

export default function LoginPage() {
  useDocumentTitle('Iniciar sesión');
  const { login, logoutReason } = useAuth();
  const toast = useToast();
  const form = useForm({ correo: '', password: '' }, (values) => validateFields(FIELDS, values));

  // Al guardar la sesion, PublicOnlyRoute redirige solo a la ruta solicitada antes del login.
  const onSubmit = async ({ correo, password }) => {
    const profile = await login(correo.trim(), password);
    toast.success(`¡Hola, ${profile.nombreCompleto}!`);
  };

  return (
    <AuthLayout
      title="Iniciar sesión"
      subtitle="Ingresa con tu correo institucional."
      footer={<p>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>}
    >
      {logoutReason === 'expired' && (
        <Alert tone="warning" title="Sesión finalizada">Tu sesión expiró o ya no es válida. Ingresa de nuevo.</Alert>
      )}
      {form.formError && <Alert tone="danger">{form.formError}</Alert>}
      <form className="form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <Field id="correo" label="Correo" error={form.errors.correo} required full>
          <input
            id="correo"
            name="correo"
            type="email"
            className="input"
            value={form.values.correo}
            onChange={form.handleChange}
            autoComplete="username"
            placeholder="nombre@u.icesi.edu.co"
            aria-invalid={Boolean(form.errors.correo)}
          />
        </Field>
        <Field id="password" label="Contraseña" error={form.errors.password} required full>
          <PasswordInput id="password" name="password" value={form.values.password} onChange={form.handleChange} error={form.errors.password} />
        </Field>
        <Button type="submit" icon="lock" loading={form.submitting} className="btn--block">Ingresar</Button>
      </form>
      <div className="demo-accounts">
        <p>Cuentas de demostración:</p>
        <div className="row-actions">
          {DEMO_ACCOUNTS.map((account) => (
            <Button
              key={account.correo}
              variant="ghost"
              size="sm"
              icon="user"
              onClick={() => form.setValues({ correo: account.correo, password: DEMO_PASSWORD })}
            >
              {account.label}
            </Button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
