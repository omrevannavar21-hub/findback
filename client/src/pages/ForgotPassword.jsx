import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../api/auth.js';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/TextField.jsx';
import { useMeta } from '../context/MetaContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { validateEmail } from '../utils/validators.js';
import { AuthLayout } from './AuthLayout.jsx';
import styles from './Auth.module.css';

export function ForgotPassword() {
  useDocumentTitle('Recover account');
  const navigate = useNavigate();
  const { directPasswordReset } = useMeta();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setSubmitting(true);
    setError('');
    setServerError('');
    setSuccessMsg('');
    try {
      const res = await forgotPassword(email.trim());
      if (res?.devResetPath) {
        navigate(res.devResetPath);
        return;
      }
      setSuccessMsg(
        res?.message || 'If an account matches that email, a password reset link has been sent.'
      );
    } catch (err) {
      if (err?.fields?.email) {
        setError(err.fields.email);
      } else {
        setServerError(err.message || 'Could not request password reset.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      heroTitle="Locked out?"
      heroSubtitle={
        directPasswordReset
          ? 'Pop in the email you signed up with and set a fresh password.'
          : 'Pop in the email you signed up with and we will send a link that works for 30 minutes.'
      }
      formHeading="Recover your account"
    >
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        {serverError && (
          <div role="alert" className={styles.bannerError}>
            {serverError}
          </div>
        )}
        {successMsg && (
          <div role="status" className={styles.bannerSuccess}>
            {successMsg}
          </div>
        )}

        <TextField
          label="Account email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@gmail.com or you@atria.edu"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
          }}
          error={error}
        />

        <Button type="submit" variant="primary" disabled={submitting} className={styles.submitBtn}>
          {directPasswordReset
            ? submitting
              ? 'Looking you up...'
              : 'Continue'
            : submitting
              ? 'Sending the link...'
              : 'Email me a link'}
        </Button>

        <p className={styles.switchLine}>
          Got it now? <Link to="/login">Back to sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
