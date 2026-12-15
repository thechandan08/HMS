import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Empty, Field, Modal, PageHeader, Pagination, Spinner, StatusBadge, fmtDate, useToast } from '../components/ui';

const SLOTS = [];
for (let h = 9; h < 18; h++) for (const m of ['00', '30']) SLOTS.push(`${String(h).padStart(2, '0')}:${m}`);
const todayStr = () => new Date().toISOString().slice(0, 10);

function BookForm({ onSaved, onClose }) {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patient: '', doctor: '', date: todayStr(), timeSlot: '09:00', reason: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    Promise.all([api.get('/patients', { params: { limit: 100 } }), api.get('/doctors', { params: { active: true } })])
      .then(([p, d]) => { setPatients(p.data.data); setDoctors(d.data); })
      .catch((e) => setError(errMsg(e)));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/appointments', form);
      toast('Appointment booked');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Book appointment" onClose={onClose}>
      <form onSubmit={submit} className="stack">
        {error && <div className="alert error">{error}</div>}
        <Field label="Patient *">
          <select value={form.patient} onChange={set('patient')} required>
            <option value="">Select patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.patientId} - {p.name}</option>)}
          </select>
        </Field>
        <Field label="Doctor *">
          <select value={form.doctor} onChange={set('doctor')} required>
            <option value="">Select doctor</option>
            {doctors.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.department})</option>)}
          </select>
        </Field>
        <div className="two-col">
          <Field label="Date *"><input type="date" min={todayStr()} value={form.date} onChange={set('date')} required /></Field>
          <Field label="Time *">
            <select value={form.timeSlot} onChange={set('timeSlot')}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select>
          </Field>
        </div>
        <Field label="Reason for visit"><input value={form.reason} onChange={set('reason')} maxLength={300} /></Field>
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Booking...' : 'Book appointment'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Appointments() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  const canBook = ['admin', 'receptionist'].includes(user.role);
  const canChange = ['admin', 'receptionist', 'doctor'].includes(user.role);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/appointments', { params: { status, date, page, limit: 10 } });
      setRows(data.data);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [status, date, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [status, date]);

  const setState = async (a, next) => {
    try {
      await api.patch(`/appointments/${a._id}/status`, { status: next });
      toast(`Marked ${next.toLowerCase()}`);
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  const remove = async (a) => {
    if (!window.confirm('Delete this appointment record permanently?')) return;
    try {
      await api.delete(`/appointments/${a._id}`);
      toast('Appointment deleted');
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title="Appointments" subtitle="Schedule visits and track their status">
        {canBook && <button className="btn primary" onClick={() => setBooking(true)}><Icon name="plus" /> Book appointment</button>}
      </PageHeader>

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option>Scheduled</option><option>Completed</option><option>Cancelled</option>
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter by date" />
        {(status || date) && <button className="btn ghost sm" onClick={() => { setStatus(''); setDate(''); }}>Clear filters</button>}
      </div>

      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty text="No appointments found" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Time</th><th>Patient</th><th>Doctor</th><th>Reason</th><th>Status</th><th /></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a._id}>
                    <td>{fmtDate(a.date)}</td>
                    <td><span className="time-pill">{a.timeSlot}</span></td>
                    <td><strong>{a.patient?.name || 'Deleted patient'}</strong><small>{a.patient?.patientId}</small></td>
                    <td>{a.doctor?.name || 'Deleted doctor'}<small>{a.doctor?.department}</small></td>
                    <td>{a.reason || '-'}</td>
                    <td><StatusBadge value={a.status} /></td>
                    <td className="row-actions">
                      {canChange && a.status === 'Scheduled' && (
                        <>
                          <button className="icon-btn ok" title="Mark completed" onClick={() => setState(a, 'Completed')}><Icon name="check" /></button>
                          <button className="icon-btn danger" title="Cancel appointment" onClick={() => setState(a, 'Cancelled')}><Icon name="x" /></button>
                        </>
                      )}
                      {user.role === 'admin' && <button className="icon-btn danger" title="Delete" onClick={() => remove(a)}><Icon name="trash" /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...meta} onChange={setPage} />
      </section>

      {booking && <BookForm onClose={() => setBooking(false)} onSaved={() => { setBooking(false); load(); }} />}
    </>
  );
}
