import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/TextField.jsx';
import { useAuth } from '../context/useAuth.js';
import { useMeta } from '../context/MetaContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { validateEmail } from '../utils/validators.js';
import { AuthLayout } from './AuthLayout.jsx';
import styles from './Auth.module.css';

export function Login() {
  useDocumentTitle('Sign in');
  const { login, sessionExpiredMessage } = useAuth();
  const { passwordResetEnabled } = useMeta();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/me';
  const sessionMessage = location.state?.sessionMessage || sessionExpiredMessage || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password) nextErrors.password = 'Enter your password';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');
    setErrors({});
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Sign-in failed. Please try again.');
      if (err.fields) setErrors(err.fields);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      heroTitle="Welcome back"
      heroSubtitle="Sign in to post items, follow your matches and handle claims."
      formHeading="Sign in to your account"
    >
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        {sessionMessage && !serverError && (
          <div role="status" className={styles.bannerError}>
            {sessionMessage}
          </div>
        )}
        {serverError && (
          <div role="alert" className={styles.bannerError}>
            {serverError}
          </div>
        )}

        <TextField
          label="College email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@campus.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <TextField
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        {passwordResetEnabled && (
          <div className={styles.forgotRow}>
            <Link to="/forgot-password" className={styles.forgotLink}>
              Trouble signing in?
            </Link>
          </div>
        )}

        <Button type="submit" variant="primary" disabled={submitting} className={styles.submitBtn}>
          {submitting ? 'Signing you in...' : 'Sign in'}
        </Button>

        <p className={styles.switchLine}>
          New to FindBack? <Link to="/register">Create a free account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
