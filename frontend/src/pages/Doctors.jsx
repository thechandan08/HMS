import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Badge, Empty, Field, Modal, PageHeader, Spinner, fmtMoney, useDebounce, useToast } from '../components/ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const BLANK = {
  name: '', email: '', phone: '', department: '', specialization: '', qualification: '',
  experience: 0, consultationFee: 0, availableDays: [], isActive: true,
};

function DoctorForm({ initial, onSaved, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({ ...BLANK, ...initial });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggleDay = (d) =>
    setForm({ ...form, availableDays: form.availableDays.includes(d) ? form.availableDays.filter((x) => x !== d) : [...form.availableDays, d] });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...form, experience: Number(form.experience), consultationFee: Number(form.consultationFee) };
      if (initial?._id) await api.put(`/doctors/${initial._id}`, body);
      else await api.post('/doctors', body);
      toast(initial?._id ? 'Doctor updated' : 'Doctor added');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial?._id ? 'Edit doctor' : 'Add doctor'} onClose={onClose} wide>
      <form onSubmit={submit} className="form-grid">
        {error && <div className="alert error full">{error}</div>}
        <Field label="Full name *"><input value={form.name} onChange={set('name')} required /></Field>
        <Field label="Department *"><input value={form.department} onChange={set('department')} required placeholder="e.g. Cardiology" /></Field>
        <Field label="Specialization"><input value={form.specialization || ''} onChange={set('specialization')} /></Field>
        <Field label="Qualification"><input value={form.qualification || ''} onChange={set('qualification')} placeholder="MBBS, MD" /></Field>
        <Field label="Email"><input type="email" value={form.email || ''} onChange={set('email')} /></Field>
        <Field label="Phone"><input value={form.phone || ''} onChange={set('phone')} /></Field>
        <Field label="Experience (years)"><input type="number" min="0" max="70" value={form.experience} onChange={set('experience')} /></Field>
        <Field label="Consultation fee (₹)"><input type="number" min="0" value={form.consultationFee} onChange={set('consultationFee')} /></Field>
        <div className="full">
          <span className="label">Available days</span>
          <div className="chips">
            {DAYS.map((d) => (
              <button type="button" key={d} className={`chip ${form.availableDays.includes(d) ? 'on' : ''}`} onClick={() => toggleDay(d)}>{d}</button>
            ))}
          </div>
        </div>
        <label className="check full">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Active (can be booked for appointments)
        </label>
        <div className="form-actions full">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Save doctor'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Doctors() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const q = useDebounce(search);
  const isAdmin = user.role === 'admin';

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/doctors', { params: { search: q } });
      setRows(data);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [q]);
  useEffect(() => { load(); }, [load]);

  const remove = async (d) => {
    if (!window.confirm(`Delete ${d.name}? Consider marking the doctor inactive instead.`)) return;
    try {
      await api.delete(`/doctors/${d._id}`);
      toast('Doctor deleted');
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title="Doctors" subtitle="Departments, specializations and availability">
        {isAdmin && <button className="btn primary" onClick={() => setEditing({})}><Icon name="plus" /> Add doctor</button>}
      </PageHeader>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" />
          <input placeholder="Search by name, department or specialization" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {!rows ? <Spinner /> : rows.length === 0 ? <section className="card"><Empty text="No doctors found" /></section> : (
        <div className="doctor-grid">
          {rows.map((d) => (
            <article className={`doctor-card ${d.isActive ? '' : 'inactive'}`} key={d._id}>
              <div className="doctor-top">
                <div className="avatar lg">{d.name.replace('Dr. ', '').charAt(0)}</div>
                <div>
                  <h3>{d.name}</h3>
                  <small>{d.specialization || d.department}</small>
                </div>
                {!d.isActive && <Badge tone="gray">Inactive</Badge>}
              </div>
              <dl>
                <div><dt>Department</dt><dd>{d.department}</dd></div>
                <div><dt>Qualification</dt><dd>{d.qualification || '-'}</dd></div>
                <div><dt>Experience</dt><dd>{d.experience} yrs</dd></div>
                <div><dt>Fee</dt><dd>{fmtMoney(d.consultationFee)}</dd></div>
              </dl>
              <div className="chips">
                {d.availableDays.length ? d.availableDays.map((x) => <span key={x} className="chip on static">{x}</span>) : <small>No days set</small>}
              </div>
              {isAdmin && (
                <div className="card-actions">
                  <button className="btn ghost sm" onClick={() => setEditing(d)}><Icon name="edit" size={14} /> Edit</button>
                  <button className="btn ghost sm danger" onClick={() => remove(d)}><Icon name="trash" size={14} /> Delete</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {editing && (
        <DoctorForm initial={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />
      )}
    </>
  );
}
