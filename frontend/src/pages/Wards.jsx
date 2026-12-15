import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Empty, Field, Modal, PageHeader, Spinner, fmtDateTime, fmtMoney, useToast } from '../components/ui';

function AdmitForm({ wards, onSaved, onClose }) {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patient: '', ward: '', doctor: '', reason: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  useEffect(() => {
    api.get('/patients', { params: { limit: 100 } }).then((r) => setPatients(r.data.data));
    api.get('/doctors', { params: { active: true } }).then((r) => setDoctors(r.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/wards/admit', form);
      toast('Patient admitted');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Admit patient" onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        {error && <div className="alert error full">{error}</div>}
        <Field label="Patient *">
          <select value={form.patient} onChange={set('patient')} required>
            <option value="">Select patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.patientId})</option>)}
          </select>
        </Field>
        <Field label="Ward *">
          <select value={form.ward} onChange={set('ward')} required>
            <option value="">Select ward</option>
            {wards.map((w) => <option key={w._id} value={w._id} disabled={w.occupied >= w.totalBeds}>{w.name} ({w.totalBeds - w.occupied} free)</option>)}
          </select>
        </Field>
        <Field label="Doctor">
          <select value={form.doctor} onChange={set('doctor')}>
            <option value="">Not specified</option>
            {doctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </Field>
        <Field label="Reason for admission"><input value={form.reason} onChange={set('reason')} maxLength={300} /></Field>
        <div className="form-actions full">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Admit'}</button>
        </div>
      </form>
    </Modal>
  );
}

function WardForm({ onSaved, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', type: 'General', totalBeds: 10, dailyCharge: 0 });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/wards', { ...form, totalBeds: Number(form.totalBeds), dailyCharge: Number(form.dailyCharge) });
      toast('Ward added');
      onSaved();
    } catch (err) { setError(errMsg(err)); }
  };
  return (
    <Modal title="Add ward" onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        {error && <div className="alert error full">{error}</div>}
        <Field label="Ward name *"><input value={form.name} onChange={set('name')} required maxLength={60} /></Field>
        <Field label="Type"><select value={form.type} onChange={set('type')}>{['General', 'Private', 'ICU', 'Paediatric', 'Maternity'].map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Number of beds *"><input type="number" min="1" max="200" value={form.totalBeds} onChange={set('totalBeds')} required /></Field>
        <Field label="Daily charge (₹)"><input type="number" min="0" value={form.dailyCharge} onChange={set('dailyCharge')} /></Field>
        <div className="form-actions full">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary">Save ward</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Wards() {
  const { user } = useAuth();
  const toast = useToast();
  const [wards, setWards] = useState(null);
  const [adm, setAdm] = useState([]);
  const [admitting, setAdmitting] = useState(false);
  const [addingWard, setAddingWard] = useState(false);
  const [error, setError] = useState('');
  const canDischarge = ['admin', 'doctor', 'nurse'].includes(user.role);

  const load = useCallback(async () => {
    try {
      const [w, a] = await Promise.all([api.get('/wards'), api.get('/wards/admissions')]);
      setWards(w.data);
      setAdm(a.data);
      setError('');
    } catch (e) { setError(errMsg(e)); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const discharge = async (a) => {
    if (!window.confirm(`Discharge ${a.patient?.name}?`)) return;
    try { await api.post(`/wards/admissions/${a._id}/discharge`); toast('Patient discharged'); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <>
      <PageHeader title="Wards and beds" subtitle="Who is admitted where, and how many beds are free">
        {user.role === 'admin' && <button className="btn ghost" onClick={() => setAddingWard(true)}><Icon name="plus" /> Add ward</button>}
        <button className="btn primary" onClick={() => setAdmitting(true)} disabled={!wards?.length}><Icon name="bed" /> Admit patient</button>
      </PageHeader>
      {error && <div className="alert error">{error}</div>}
      {!wards ? <Spinner /> : wards.length === 0 ? <section className="card"><Empty text="No wards yet. An admin can add the first one." /></section> : (
        <div className="ward-grid">
          {wards.map((w) => {
            const pct = Math.round((w.occupied / w.totalBeds) * 100);
            return (
              <article className="ward-card" key={w._id}>
                <div className="ward-top"><h3>{w.name}</h3><span className="chip static on">{w.type}</span></div>
                <div className="bed-bar"><div className={pct >= 90 ? 'full' : pct >= 70 ? 'busy' : ''} style={{ width: `${pct}%` }} /></div>
                <p><strong>{w.totalBeds - w.occupied}</strong> free of {w.totalBeds} beds · {fmtMoney(w.dailyCharge)}/day</p>
              </article>
            );
          })}
        </div>
      )}
      <section className="card flush">
        <div className="card-title" style={{ padding: '18px 22px 0' }}><h3>Currently admitted</h3></div>
        {adm.length === 0 ? <Empty text="No one is admitted right now" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Patient</th><th>Ward / bed</th><th>Doctor</th><th>Reason</th><th>Since</th>{canDischarge && <th />}</tr></thead>
              <tbody>
                {adm.map((a) => (
                  <tr key={a._id}>
                    <td><strong>{a.patient?.name}</strong><small>{a.patient?.patientId}</small></td>
                    <td>{a.ward?.name}<small>Bed {a.bedNo}</small></td>
                    <td>{a.doctor?.name || '-'}</td>
                    <td>{a.reason || '-'}</td>
                    <td>{fmtDateTime(a.admittedAt)}</td>
                    {canDischarge && <td><button className="btn ghost sm" onClick={() => discharge(a)}>Discharge</button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {admitting && <AdmitForm wards={wards} onClose={() => setAdmitting(false)} onSaved={() => { setAdmitting(false); load(); }} />}
      {addingWard && <WardForm onClose={() => setAddingWard(false)} onSaved={() => { setAddingWard(false); load(); }} />}
    </>
  );
}
