import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCsrfToken } from '../utils/csrf';
import { safeRedirectPath } from '../utils/sanitize';
import { validateEmail, validateName, validatePassword, collectErrors } from '../utils/validation';
import FormField from '../components/FormField';
import CsrfField from '../components/CsrfField';

function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = safeRedirectPath(location.state?.from, '/account');

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [csrfToken] = useState(getCsrfToken);

  if (isAuthenticated && !submitting) return <Navigate to={from} replace />;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = collectErrors({
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: form.confirm === form.password ? '' : 'Passwords do not match.'
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, csrfToken });
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="section auth-page">
      <h1 className="page-title">Create Account</h1>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="form-error" role="alert">{serverError}</p>}

        <CsrfField token={csrfToken} />
        <FormField id="register-name" name="name" label="Name" autoComplete="name"
          value={form.name} onChange={handleChange} error={errors.name} maxLength={60} />
        <FormField id="register-email" name="email" type="email" label="Email" autoComplete="email"
          value={form.email} onChange={handleChange} error={errors.email} maxLength={120} />
        <FormField id="register-password" name="password" type="password" label="Password"
          autoComplete="new-password" value={form.password} onChange={handleChange} error={errors.password} />
        <p className="field-hint">At least 8 characters with a letter and a number.</p>
        <FormField id="register-confirm" name="confirm" type="password" label="Confirm Password"
          autoComplete="new-password" value={form.confirm} onChange={handleChange} error={errors.confirm} />

        <button type="submit" className="btn btn-full" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to="/login" state={location.state}>Log in</Link>
        </p>
      </form>
    </section>
  );
}

export default RegisterPage;
