import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Icon from './Icon';

// ---------- toasts ----------
const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ---------- modal ----------
export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// ---------- small pieces ----------
export const Badge = ({ tone = 'gray', children }) => <span className={`badge ${tone}`}>{children}</span>;

const STATUS_TONE = {
  Scheduled: 'blue', Completed: 'green', Cancelled: 'red',
  Outpatient: 'blue', Admitted: 'amber', Discharged: 'green',
  Unpaid: 'amber', Paid: 'green',
  admin: 'purple', doctor: 'blue', nurse: 'teal', receptionist: 'amber',
};
export const StatusBadge = ({ value }) => <Badge tone={STATUS_TONE[value] || 'gray'}>{value}</Badge>;

export const Spinner = ({ label = 'Loading...' }) => (
  <div className="spinner-wrap"><div className="spinner" /><span>{label}</span></div>
);

export const Empty = ({ text = 'Nothing here yet' }) => <div className="empty">{text}</div>;

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="page-head">
    <div>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    <div className="page-actions">{children}</div>
  </div>
);

export function Pagination({ page, pages, total, onChange }) {
  if (!total) return null;
  return (
    <div className="pagination">
      <span>{total} record{total === 1 ? '' : 's'}</span>
      <div>
        <button className="btn ghost sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
        <span className="page-num">Page {page} of {pages}</span>
        <button className="btn ghost sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export const Field = ({ label, children, hint }) => (
  <label className="field">
    <span>{label}</span>
    {children}
    {hint && <small>{hint}</small>}
  </label>
);

// ---------- password helpers ----------
export const passwordChecks = (pw) => [
  { ok: pw.length >= 10, text: 'At least 10 characters' },
  { ok: /[a-z]/.test(pw), text: 'Lowercase letter' },
  { ok: /[A-Z]/.test(pw), text: 'Uppercase letter' },
  { ok: /[0-9]/.test(pw), text: 'Number' },
  { ok: /[^A-Za-z0-9]/.test(pw), text: 'Special character' },
];

export function PasswordStrength({ password }) {
  const checks = passwordChecks(password);
  const score = checks.filter((c) => c.ok).length;
  const tone = score <= 2 ? 'weak' : score < 5 ? 'fair' : 'strong';
  return (
    <div className="strength">
      <div className="strength-bar"><div className={`strength-fill ${tone}`} style={{ width: `${(score / 5) * 100}%` }} /></div>
      <ul>
        {checks.map((c) => <li key={c.text} className={c.ok ? 'ok' : ''}>{c.ok ? '✓' : '○'} {c.text}</li>)}
      </ul>
    </div>
  );
}

export function PasswordInput({ value, onChange, placeholder, autoComplete, id, required = true }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder}
        autoComplete={autoComplete} required={required} />
      <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
        <Icon name={show ? 'eyeOff' : 'eye'} />
      </button>
    </div>
  );
}

export const generatePassword = () => {
  const sets = ['abcdefghjkmnpqrstuvwxyz', 'ABCDEFGHJKMNPQRSTUVWXYZ', '23456789', '!@#$%^&*'];
  const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const chars = sets.map((s) => s[rand(s.length)]);
  const all = sets.join('');
  while (chars.length < 14) chars.push(all[rand(all.length)]);
  return chars.sort(() => rand(3) - 1).join('');
};

// ---------- hooks / formatters ----------
export function useDebounce(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never';
export const fmtMoney = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
