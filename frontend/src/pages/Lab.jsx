import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Badge, Empty, Field, Modal, PageHeader, Pagination, Spinner, fmtDateTime, fmtMoney, useToast } from '../components/ui';

const TONE = { Ordered: 'blue', 'Sample Collected': 'amber', Completed: 'green', Cancelled: 'red' };
const CATS = ['Blood', 'Urine', 'Imaging', 'Cardiac', 'Other'];
const COMMON = ['Complete Blood Count', 'Blood Sugar (Fasting)', 'Lipid Profile', 'Liver Function Test', 'Thyroid Profile', 'Urine Routine', 'Chest X-Ray', 'ECG'];

function OrderForm({ onSaved, onClose }) {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patient: '', doctor: '', test: '', category: 'Blood', price: 0 });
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
      await api.post('/lab', { ...form, price: Number(form.price) });
      toast('Lab test ordered');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="New lab order" onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        {error && <div className="alert error full">{error}</div>}
        <Field label="Patient *">
          <select value={form.patient} onChange={set('patient')} required>
            <option value="">Select patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.patientId})</option>)}
          </select>
        </Field>
        <Field label="Ordering doctor">
          <select value={form.doctor} onChange={set('doctor')}>
            <option value="">Not specified</option>
            {doctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </Field>
        <Field label="Test *"><input list="tests" value={form.test} onChange={set('test')} required maxLength={120} />
          <datalist id="tests">{COMMON.map((t) => <option key={t} value={t} />)}</datalist></Field>
        <Field label="Type"><select value={form.category} onChange={set('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Price (₹)"><input type="number" min="0" value={form.price} onChange={set('price')} /></Field>
        <div className="form-actions full">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Order test'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Lab() {
  const { user } = useAuth();
  const toast = useToast();
  const canWork = ['admin', 'doctor', 'nurse'].includes(user.role);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [result, setResult] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data: d } = await api.get('/lab', { params: { status, page } });
      setData(d);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [status, page]);
  useEffect(() => { load(); }, [load]);

  const patch = async (id, body, msg) => {
    try { await api.patch(`/lab/${id}`, body); toast(msg); setResult(null); setText(''); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <>
      <PageHeader title="Laboratory" subtitle="Order tests, track samples and record results">
        <button className="btn primary" onClick={() => setCreating(true)}><Icon name="plus" /> New lab order</button>
      </PageHeader>
      <div className="toolbar">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {Object.keys(TONE).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!data ? <Spinner /> : data.rows.length === 0 ? <Empty text="No lab orders yet" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Patient</th><th>Test</th><th>Status</th><th>Price</th>{canWork && <th>Actions</th>}</tr></thead>
              <tbody>
                {data.rows.map((o) => (
                  <tr key={o._id}>
                    <td><strong>{o.orderId}</strong><small>{fmtDateTime(o.createdAt)}</small></td>
                    <td>{o.patient?.name}<small>{o.patient?.patientId}</small></td>
                    <td>{o.test}<small>{o.category}{o.doctor ? ` · ${o.doctor.name}` : ''}</small>
                      {o.result && <small className="lab-result">Result: {o.result}</small>}</td>
                    <td><Badge tone={TONE[o.status]}>{o.status}</Badge></td>
                    <td>{fmtMoney(o.price)}</td>
                    {canWork && (
                      <td className="row-actions wrap">
                        {o.status === 'Ordered' && <button className="btn ghost sm" onClick={() => patch(o._id, { status: 'Sample Collected' }, 'Sample marked collected')}>Sample taken</button>}
                        {['Ordered', 'Sample Collected'].includes(o.status) && <button className="btn ghost sm" onClick={() => { setResult(o); setText(''); }}>Add result</button>}
                        {['Ordered', 'Sample Collected'].includes(o.status) && <button className="btn ghost sm danger" onClick={() => patch(o._id, { status: 'Cancelled' }, 'Order cancelled')}>Cancel</button>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {data && <Pagination page={data.page} pages={data.pages} total={data.total} onChange={setPage} />}
      {creating && <OrderForm onClose={() => setCreating(false)} onSaved={() => { setCreating(false); load(); }} />}
      {result && (
        <Modal title={`Result for ${result.orderId}`} onClose={() => setResult(null)}>
          <div className="stack">
            <p>{result.test} · {result.patient?.name}</p>
            <textarea rows="5" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type the result and any notes" maxLength={2000} />
            <div className="form-actions">
              <button className="btn ghost" onClick={() => setResult(null)}>Cancel</button>
              <button className="btn primary" disabled={!text.trim()} onClick={() => patch(result._id, { result: text }, 'Result saved')}>Save result</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
