import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Empty, Field, Modal, PageHeader, Pagination, Spinner, StatusBadge, useDebounce, useToast } from '../components/ui';

const BLANK = {
  name: '', age: '', gender: 'Male', phone: '', email: '', address: '', bloodGroup: '',
  allergies: '', medicalHistory: '', status: 'Outpatient', emergencyContact: { name: '', phone: '' },
};
const BLOOD = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function PatientForm({ initial, clinicalOnly, onSaved, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({ ...BLANK, ...initial, emergencyContact: { ...BLANK.emergencyContact, ...initial?.emergencyContact } });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const lock = clinicalOnly; // doctors may only edit clinical fields

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...form, age: Number(form.age) };
      if (initial?._id) await api.put(`/patients/${initial._id}`, body);
      else await api.post('/patients', body);
      toast(initial?._id ? 'Patient updated' : 'Patient registered');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial?._id ? `Edit patient ${initial.patientId}` : 'Register new patient'} onClose={onClose} wide>
      <form onSubmit={submit} className="form-grid">
        {error && <div className="alert error full">{error}</div>}
        <Field label="Full name *"><input value={form.name} onChange={set('name')} required disabled={lock} maxLength={100} /></Field>
        <Field label="Age *"><input type="number" min="0" max="130" value={form.age} onChange={set('age')} required disabled={lock} /></Field>
        <Field label="Gender *">
          <select value={form.gender} onChange={set('gender')} disabled={lock}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </Field>
        <Field label="Phone *"><input value={form.phone} onChange={set('phone')} required disabled={lock} maxLength={20} /></Field>
        <Field label="Email"><input type="email" value={form.email || ''} onChange={set('email')} disabled={lock} /></Field>
        <Field label="Blood group">
          <select value={form.bloodGroup} onChange={set('bloodGroup')} disabled={lock}>
            {BLOOD.map((b) => <option key={b} value={b}>{b || 'Unknown'}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select value={form.status} onChange={set('status')}>
            <option>Outpatient</option><option>Admitted</option><option>Discharged</option>
          </select>
        </Field>
        <Field label="Address"><input value={form.address || ''} onChange={set('address')} disabled={lock} maxLength={250} /></Field>
        <Field label="Emergency contact name">
          <input value={form.emergencyContact.name || ''} disabled={lock}
            onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })} />
        </Field>
        <Field label="Emergency contact phone">
          <input value={form.emergencyContact.phone || ''} disabled={lock}
            onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })} />
        </Field>
        <div className="full"><Field label="Allergies"><input value={form.allergies || ''} onChange={set('allergies')} maxLength={250} /></Field></div>
        <div className="full">
          <Field label="Medical history">
            <textarea rows="3" value={form.medicalHistory || ''} onChange={set('medicalHistory')} maxLength={1000} />
          </Field>
        </div>
        <div className="form-actions full">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Save patient'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Patients() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null | {} (new) | patient
  const [error, setError] = useState('');
  const q = useDebounce(search);

  const canCreate = ['admin', 'receptionist', 'nurse'].includes(user.role);
  const canDelete = user.role === 'admin';

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/patients', { params: { search: q, status, page, limit: 10 } });
      setRows(data.data);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [q, status, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [q, status]);

  const remove = async (p) => {
    if (!window.confirm(`Delete patient ${p.name} (${p.patientId})? This cannot be undone.`)) return;
    try {
      await api.delete(`/patients/${p._id}`);
      toast('Patient deleted');
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title="Patients" subtitle="Register, search and manage patient records">
        {canCreate && (
          <button className="btn primary" onClick={() => setEditing({})}><Icon name="plus" /> New patient</button>
        )}
      </PageHeader>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" />
          <input placeholder="Search by name, phone or patient ID" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option>Outpatient</option><option>Admitted</option><option>Discharged</option>
        </select>
      </div>

      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty text="No patients found" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Age / Gender</th><th>Phone</th><th>Blood</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p._id}>
                    <td><code>{p.patientId}</code></td>
                    <td><strong>{p.name}</strong>{p.allergies && <small className="warn">Allergy: {p.allergies}</small>}</td>
                    <td>{p.age} / {p.gender}</td>
                    <td>{p.phone}</td>
                    <td>{p.bloodGroup || '-'}</td>
                    <td><StatusBadge value={p.status} /></td>
                    <td className="row-actions">
                      <button className="icon-btn" title="Edit" onClick={() => setEditing(p)}><Icon name="edit" /></button>
                      {canDelete && <button className="icon-btn danger" title="Delete" onClick={() => remove(p)}><Icon name="trash" /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...meta} onChange={setPage} />
      </section>

      {editing && (
        <PatientForm
          initial={editing._id ? editing : null}
          clinicalOnly={user.role === 'doctor'}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </>
  );
}
