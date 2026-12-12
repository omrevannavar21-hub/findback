import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Checkbox } from '../components/ui/Checkbox.jsx';
import { Select } from '../components/ui/Select.jsx';
import { TextField } from '../components/ui/TextField.jsx';
import { useAuth } from '../context/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { validateEmail } from '../utils/validators.js';
import { AuthLayout } from './AuthLayout.jsx';
import styles from './Auth.module.css';

export function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    usn: '',
    phone: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function setField(key, val) {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'Tell us your name';
    const emailErr = validateEmail(values.email);
    if (emailErr) nextErrors.email = emailErr;
    if (!values.password || values.password.length < 8 || values.password.length > 72) {
      nextErrors.password = 'Use between 8 and 72 characters';
    }
    if (!values.acceptTerms) {
      nextErrors.acceptTerms = 'Please accept the Terms of use and Privacy notice to continue';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');
    setErrors({});
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
        usn: values.usn.trim(),
        phone: values.phone.trim(),
        acceptTerms: values.acceptTerms,
      });
      navigate('/me', { replace: true });
    } catch (err) {
      setServerError(err.message || 'We could not set up your account. Please try again.');
      if (err.fields) setErrors(err.fields);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      heroTitle="Join FindBack"
      heroSubtitle="A free account for Atria students and staff. Takes about a minute."
      formHeading="Your details"
    >
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        {serverError && (
          <div role="alert" className={styles.bannerError}>
            {serverError}
          </div>
        )}

        <TextField
          label="Your name"
          required
          autoComplete="name"
          placeholder="Ananya Rao"
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
          error={errors.name}
        />

        <TextField
          label="College email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@campus.edu"
          value={values.email}
          onChange={(e) => setField('email', e.target.value)}
          error={errors.email}
        />

        <TextField
          label="Password"
          type="password"
          required
          maxLength={72}
          autoComplete="new-password"
          placeholder="8 to 72 characters"
          helper="Pick something you don't use anywhere else."
          value={values.password}
          onChange={(e) => setField('password', e.target.value)}
          error={errors.password}
        />

        <div className={styles.rowTwo}>
          <Select
            label="I am a"
            value={values.role}
            onChange={(e) => setField('role', e.target.value)}
          >
            <option value="student">Student</option>
            <option value="staff">Staff</option>
          </Select>

          <TextField
            label="USN (if student)"
            placeholder="Optional"
            value={values.usn}
            onChange={(e) => setField('usn', e.target.value)}
            error={errors.usn}
          />
        </div>

        <TextField
          label="Phone"
          type="tel"
          placeholder="Optional"
          helper="Optional. Only used to reach you about a claim, never shown on posts."
          value={values.phone}
          onChange={(e) => setField('phone', e.target.value)}
          error={errors.phone}
        />

        <Checkbox
          checked={values.acceptTerms}
          onChange={(e) => setField('acceptTerms', e.target.checked)}
          label={
            <>
              I accept the <Link to="/terms">Terms of use</Link> and{' '}
              <Link to="/privacy">Privacy notice</Link> (required)
            </>
          }
          error={errors.acceptTerms}
        />

        <Button type="submit" variant="primary" disabled={submitting} className={styles.submitBtn}>
          {submitting ? 'Setting things up...' : 'Create my account'}
        </Button>

        <p className={styles.switchLine}>
          Already registered? <Link to="/login">Sign in instead</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
