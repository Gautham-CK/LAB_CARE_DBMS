
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  ArrowRight,
  Eye,
  EyeOff,
  FlaskConical,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';

import Toast from '../components/Toast.jsx';
import { supabase } from '../services/supabase.js';

// Validate email address
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Update form values
  function update(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

    setError('');
  }

  // Handle registration and login
  async function submit(event) {
    event.preventDefault();
    setError('');

    if (!validateEmail(values.email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    // Registration validation
    if (isRegister) {
      if (!values.name.trim()) {
        setError('Enter your full name.');
        return;
      }

      if (
        values.phone &&
        !/^[+()\d\s-]{7,20}$/.test(values.phone)
      ) {
        setError('Enter a valid phone number.');
        return;
      }

      if (values.password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return;
      }
    } else {
      if (!values.password) {
        setError('Enter your password.');
        return;
      }
    }

    setLoading(true);

    try {
      // REGISTRATION USING SUPABASE AUTH
      if (isRegister) {
        const { data, error: signUpError } =
          await supabase.auth.signUp({
            email: values.email.trim(),
            password: values.password,
            options: {
              emailRedirectTo: `${window.location.origin}/login`,
              data: {
                name: values.name.trim(),
                phone: values.phone.trim(),
                department: values.department.trim(),
              },
            },
          });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          setToast({
            tone: 'success',
            message: 'Account created successfully!',
          });

          navigate('/', { replace: true });
        } else {
          setToast({
            tone: 'success',
            message:
              'Registration successful! Please check your email to confirm your account.',
          });

          window.setTimeout(() => {
            navigate('/login');
          }, 2500);
        }

        return;
      }

      // LOGIN USING SUPABASE AUTH
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: values.email.trim(),
          password: values.password,
        });

      if (loginError) {
        setError(loginError.message);
        return;
      }

      if (data.session) {
        setToast({
          tone: 'success',
          message: 'Login successful!',
        });

        navigate('/', { replace: true });
      }
    } catch (requestError) {
      setError(
        requestError.message ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">

      <Toast
        toast={toast}
        onDismiss={() => setToast(null)}
      />

      <div className="auth-brand">
        <Link to="/login" className="auth-brand-link">
          <span className="auth-brand-mark">
            <FlaskConical size={21} />
          </span>
          <strong>LabCare</strong>
        </Link>
      </div>

      <div className="auth-layout">

        <section className="auth-card">

          <div className="auth-card-heading">

            <div className="auth-heading-icon">
              <UserRound size={20} />
            </div>

            <span className="auth-eyebrow">
              {isRegister ? 'JOIN LABCARE' : 'WELCOME BACK'}
            </span>

            <h1>
              {isRegister
                ? 'Create your account'
                : 'Sign in to LabCare'}
            </h1>

            <p>
              {isRegister
                ? 'Register your profile with the laboratory workspace.'
                : 'Enter your credentials to continue to your workspace.'}
            </p>

          </div>

          <form
            className="auth-form"
            onSubmit={submit}
            noValidate
          >

            {/* FULL NAME */}
            {isRegister && (
              <>
                <label className="field-label" htmlFor="name">
                  Full name <span>*</span>
                </label>

                <div className="input-wrap">
                  <UserRound size={17} />

                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="e.g. Alex Morgan"
                    value={values.name}
                    onChange={update}
                    required
                  />
                </div>
              </>
            )}

            {/* EMAIL */}
            <label className="field-label" htmlFor="email">
              Email address <span>*</span>
            </label>

            <div className="input-wrap">
              <Mail size={17} />

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@institution.edu"
                value={values.email}
                onChange={update}
                required
              />
            </div>

            {/* REGISTRATION FIELDS */}
            {isRegister && (
              <>
                <div className="form-grid">

                  <div>
                    <label
                      className="field-label"
                      htmlFor="phone"
                    >
                      Phone number
                    </label>

                    <input
                      className="plain-input"
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 9876543210"
                      value={values.phone}
                      onChange={update}
                    />
                  </div>

                  <div>
                    <label
                      className="field-label"
                      htmlFor="department"
                    >
                      Department
                    </label>

                    <input
                      className="plain-input"
                      id="department"
                      name="department"
                      placeholder="e.g. ISE"
                      value={values.department}
                      onChange={update}
                    />
                  </div>

                </div>

                <p className="auth-secure-note">
                  New accounts are registered with the STUDENT role.
                </p>
              </>
            )}

            {/* PASSWORD */}
            <label className="field-label" htmlFor="password">
              {isRegister ? 'Create password' : 'Password'}
              <span> *</span>
            </label>

            <div className="input-wrap">
              <LockKeyhole size={17} />

              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  isRegister
                    ? 'new-password'
                    : 'current-password'
                }
                placeholder={
                  isRegister
                    ? 'Minimum 6 characters'
                    : 'Enter your password'
                }
                value={values.password}
                onChange={update}
                required
              />

              <button
                className="password-toggle"
                type="button"
                onClick={() =>
                  setShowPassword((shown) => !shown)
                }
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="spinner"
                  />

                  {isRegister
                    ? 'Creating account…'
                    : 'Signing in…'}
                </>
              ) : (
                <>
                  {isRegister
                    ? 'Create account'
                    : 'Sign in'}

                  <ArrowRight size={17} />
                </>
              )}
            </button>

          </form>

          {/* SWITCH LOGIN / REGISTER */}
          <div className="auth-switch">
            {isRegister ? (
              <>
                Already registered?{' '}
                <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                New to LabCare?{' '}
                <Link to="/register">
                  Create an account
                </Link>
              </>
            )}
          </div>

          <p className="auth-secure-note">
            <LockKeyhole size={13} />
            Secure authentication powered by Supabase.
          </p>

        </section>

        {/* RIGHT SIDE CONTENT */}
        <aside className="auth-aside">

          <div className="auth-aside-mark">
            <FlaskConical size={23} />
          </div>

          <span className="auth-eyebrow">
            BUILT FOR BETTER LABS
          </span>

          <h2>
            Everything your lab needs to run smoothly.
          </h2>

          <p>
            Keep equipment, maintenance, and support organized
            in one clear workspace.
          </p>

        </aside>

      </div>

      <div className="auth-footer">
        <span>
          © {new Date().getFullYear()} LabCare
        </span>

        <span>Laboratory operations workspace</span>
      </div>

    </main>
  );
}
