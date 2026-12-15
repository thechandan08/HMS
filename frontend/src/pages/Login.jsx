import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import Icon from '../components/Icon';
import { PasswordInput } from '../components/ui';
import siteConfig from '../siteConfig';

export default function Login() {
  const { user, loading, login, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to={location.state?.from || '/dashboard'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <i className="lp-orb a" /><i className="lp-orb b" /><i className="lp-orb c" />
      <div className="login-shell">
      <section className="login-hero">
        <div className="login-hero-inner">
          <Link to="/" className="brand light" title="Back to the website">
            <img className="brand-crest" src="/crest.png" alt="" width="40" height="40" />
            <div><strong>ChanduMedics</strong><small>Staff portal</small></div>
          </Link>
          <h1>Sign in with your own account.</h1>
          <p>Patient records, appointments and bills are all in here, so a few rules apply.</p>
          <ul>
            <li><Icon name="key" /> Never share your password. Ask the administrator for an account instead.</li>
            <li><Icon name="shield" /> You only see what your role needs.</li>
            <li><Icon name="audit" /> Opening a patient file is logged with your name.</li>
          </ul>
          <div className="login-contact">
            <small>Need help signing in?</small>
            <a href={`tel:${siteConfig.phoneRaw}`}><Icon name="phone" /> {siteConfig.phone}</a>
            <a href={`mailto:${siteConfig.email}`}><Icon name="mail" /> {siteConfig.email}</a>
          </div>
        </div>
        <svg className="login-ecg" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 H120 L135 20 L145 4 L160 36 L172 14 L180 20 H330 L345 20 L355 4 L370 36 L382 14 L390 20 H600" />
        </svg>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={submit} noValidate>
          <div className="login-icon"><Icon name="lock" size={26} /></div>
          <h2>Staff sign in</h2>
          <p className="muted">Use the account the hospital administrator set up for you.</p>

          {notice && !error && <div className="alert info" role="status">{notice}</div>}
          {error && <div className="alert error" role="alert">{error}</div>}

          <label className="field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@hospital.com"
              autoComplete="username" autoFocus required />
          </label>
          <label className="field">
            <span>Password</span>
            <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password" autoComplete="current-password" />
          </label>

          <button className="btn primary block" disabled={busy}>{busy ? 'Please wait...' : 'Sign in'}</button>

          <Link to="/" className="login-back">&larr; Back to the website</Link>
          <p className="login-foot">
            <Icon name="shield" size={14} /> Authorized personnel only. Access is monitored and logged.
          </p>
        </form>
      </section>
      </div>
    </div>
  );
}
