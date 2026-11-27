import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCsrfToken } from '../utils/csrf';
import { safeRedirectPath } from '../utils/sanitize';
import { validateEmail, collectErrors } from '../utils/validation';
import FormField from '../components/FormField';
import CsrfField from '../components/CsrfField';

function LoginPage() {
  const { login, isAuthenticated, notice, clearNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Only internal paths are allowed, so ?from can't redirect to another site
  const from = safeRedirectPath(location.state?.from, '/account');

  const [form, setForm] = useState({ email: '', password: '' });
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
    clearNotice();
    const found = collectErrors({
      email: validateEmail(form.email),
      password: form.password ? '' : 'Password is required.'
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await login({ ...form, csrfToken });
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="section auth-page">
      <h1 className="page-title">Log In</h1>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {notice && <p className="form-notice" role="status">{notice}</p>}
        {location.state?.from && !notice && (
          <p className="form-notice" role="status">Please log in to continue.</p>
        )}
        {serverError && <p className="form-error" role="alert">{serverError}</p>}

        <CsrfField token={csrfToken} />
        <FormField
          id="login-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <FormField
          id="login-password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <button type="submit" className="btn btn-full" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
        <p className="auth-switch">
          New here? <Link to="/register" state={location.state}>Create an account</Link>
        </p>
      </form>
    </section>
  );
}

export default LoginPage;
