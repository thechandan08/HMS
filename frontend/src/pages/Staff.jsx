import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import {
  Badge, Field, Modal, PageHeader, PasswordInput, PasswordStrength, Spinner, StatusBadge,
  fmtDateTime, generatePassword, passwordChecks, useToast,
} from '../components/ui';

const ROLES = ['admin', 'doctor', 'nurse', 'receptionist'];

// Used for both "create staff account" and "reset password": admin sets the password
function PasswordForm({ title, withProfile, onSaved, onClose, userId }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', role: 'receptionist', password: '' });
  const [shown, setShown] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const valid = passwordChecks(form.password).every((c) => c.ok);

  const submit = async (e) => {
    e.preventDefault();
    if (!valid) return setError('Password does not meet the requirements');
    setBusy(true);
    setError('');
    try {
      if (withProfile) await api.post('/users', form);
      else await api.post(`/users/${userId}/reset-password`, { password: form.password });
      setShown(form.password);
      toast(withProfile ? 'Staff account created' : 'Password reset');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (shown) {
    return (
      <Modal title={title} onClose={onSaved}>
        <div className="stack">
          <div className="alert info">Give this password to the staff member in person or over a call. Write it down now, it will not be shown again.</div>
          <div className="secret-box">{shown}</div>
          <button className="btn primary" onClick={onSaved}>Done</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="stack">
        {error && <div className="alert error">{error}</div>}
        {withProfile && (
          <>
            <Field label="Full name *"><input value={form.name} onChange={set('name')} required maxLength={80} /></Field>
            <Field label="Work email *"><input type="email" value={form.email} onChange={set('email')} required /></Field>
            <Field label="Role *">
              <select value={form.role} onChange={set('role')}>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</select>
            </Field>
          </>
        )}
        <Field label="Password *">
          <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>
        <button type="button" className="btn ghost sm" onClick={() => setForm({ ...form, password: generatePassword() })}>
          <Icon name="key" size={14} /> Generate strong password
        </button>
        <PasswordStrength password={form.password} />
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : withProfile ? 'Create account' : 'Reset password'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Staff() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/users');
      setRows(data);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (fn, okMsg) => {
    try {
      await fn();
      toast(okMsg);
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title="Staff accounts" subtitle="Only administrators can create accounts. There is no public sign-up.">
        <button className="btn primary" onClick={() => setCreating(true)}><Icon name="plus" /> New staff account</button>
      </PageHeader>

      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Last login</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map((u) => {
                  const self = u._id === me._id;
                  return (
                    <tr key={u._id} className={u.isActive ? '' : 'dim'}>
                      <td><strong>{u.name}{self && ' (you)'}</strong><small>{u.email}</small></td>
                      <td>
                        <select value={u.role} disabled={self}
                          onChange={(e) => act(() => api.put(`/users/${u._id}`, { role: e.target.value }), 'Role updated')}>
                          {ROLES.map((r) => <option key={r}>{r}</option>)}
                        </select>
                      </td>
                      <td>
                        <div className="badges">
                          {!u.isActive && <Badge tone="red">Disabled</Badge>}
                          {u.isActive && <Badge tone="green">Active</Badge>}
                        </div>
                      </td>
                      <td>{fmtDateTime(u.lastLoginAt)}</td>
                      <td className="row-actions wrap">
                        <button className="btn ghost sm" onClick={() => setResetting(u)}>Reset password</button>
                        {!self && (
                          <button className={`btn ghost sm ${u.isActive ? 'danger' : ''}`}
                            onClick={() => act(() => api.put(`/users/${u._id}`, { isActive: !u.isActive }), u.isActive ? 'Account disabled' : 'Account enabled')}>
                            {u.isActive ? 'Disable' : 'Enable'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {creating && <PasswordForm title="New staff account" withProfile onClose={() => setCreating(false)} onSaved={() => { setCreating(false); load(); }} />}
      {resetting && <PasswordForm title={`Reset password for ${resetting.name}`} userId={resetting._id} onClose={() => setResetting(null)} onSaved={() => { setResetting(null); load(); }} />}
    </>
  );
}
