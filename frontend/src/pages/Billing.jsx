import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Empty, Field, Modal, PageHeader, Pagination, Spinner, StatusBadge, fmtDate, fmtMoney, useToast } from '../components/ui';

function InvoiceForm({ onSaved, onClose }) {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [patient, setPatient] = useState('');
  const [items, setItems] = useState([{ description: 'Consultation fee', quantity: 1, amount: '' }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/patients', { params: { limit: 100 } }).then((r) => setPatients(r.data.data)).catch((e) => setError(errMsg(e)));
  }, []);

  const update = (i, k, v) => setItems(items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)));
  const total = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.amount) || 0), 0);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/invoices', { patient, items });
      toast('Invoice created');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Create invoice" onClose={onClose} wide>
      <form onSubmit={submit} className="stack">
        {error && <div className="alert error">{error}</div>}
        <Field label="Patient *">
          <select value={patient} onChange={(e) => setPatient(e.target.value)} required>
            <option value="">Select patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.patientId} - {p.name}</option>)}
          </select>
        </Field>
        <div>
          <span className="label">Items</span>
          {items.map((it, i) => (
            <div className="item-row" key={i}>
              <input placeholder="Description" value={it.description} required onChange={(e) => update(i, 'description', e.target.value)} />
              <input type="number" min="1" placeholder="Qty" value={it.quantity} required onChange={(e) => update(i, 'quantity', e.target.value)} />
              <input type="number" min="0" step="0.01" placeholder="Amount (₹)" value={it.amount} required onChange={(e) => update(i, 'amount', e.target.value)} />
              <button type="button" className="icon-btn danger" disabled={items.length === 1} onClick={() => setItems(items.filter((_, x) => x !== i))} aria-label="Remove item">
                <Icon name="trash" />
              </button>
            </div>
          ))}
          <button type="button" className="btn ghost sm" onClick={() => setItems([...items, { description: '', quantity: 1, amount: '' }])}>
            <Icon name="plus" size={14} /> Add item
          </button>
        </div>
        <div className="total-line">Total <strong>{fmtMoney(total)}</strong></div>
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Create invoice'}</button>
        </div>
      </form>
    </Modal>
  );
}

function PayForm({ invoice, onSaved, onClose }) {
  const toast = useToast();
  const [method, setMethod] = useState('Cash');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch(`/invoices/${invoice._id}/pay`, { paymentMethod: method });
      toast('Payment recorded');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={`Collect payment ${invoice.invoiceNo}`} onClose={onClose}>
      <form onSubmit={submit} className="stack">
        {error && <div className="alert error">{error}</div>}
        <div className="total-line">Amount due <strong>{fmtMoney(invoice.total)}</strong></div>
        <Field label="Payment method">
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>Cash</option><option>Card</option><option>UPI</option><option>Insurance</option>
          </select>
        </Field>
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Mark as paid'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Billing() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/invoices', { params: { status, page, limit: 10 } });
      setRows(data.data);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [status, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [status]);

  const cancel = async (inv) => {
    if (!window.confirm(`Cancel invoice ${inv.invoiceNo}?`)) return;
    try {
      await api.patch(`/invoices/${inv._id}/cancel`);
      toast('Invoice cancelled');
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title="Billing" subtitle="Invoices and payments">
        <button className="btn primary" onClick={() => setCreating(true)}><Icon name="plus" /> New invoice</button>
      </PageHeader>

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All invoices</option>
          <option>Unpaid</option><option>Paid</option><option>Cancelled</option>
        </select>
      </div>

      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty text="No invoices found" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Invoice</th><th>Patient</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th /></tr></thead>
              <tbody>
                {rows.map((inv) => (
                  <tr key={inv._id}>
                    <td><code>{inv.invoiceNo}</code></td>
                    <td><strong>{inv.patient?.name || 'Deleted patient'}</strong><small>{inv.patient?.patientId}</small></td>
                    <td>{inv.items.length}</td>
                    <td><strong>{fmtMoney(inv.total)}</strong></td>
                    <td><StatusBadge value={inv.status} />{inv.paymentMethod && <small>{inv.paymentMethod}</small>}</td>
                    <td>{fmtDate(inv.createdAt)}</td>
                    <td className="row-actions">
                      {inv.status === 'Unpaid' && <button className="btn ghost sm" onClick={() => setPaying(inv)}>Collect</button>}
                      {inv.status !== 'Paid' && inv.status !== 'Cancelled' && user.role === 'admin' && (
                        <button className="icon-btn danger" title="Cancel invoice" onClick={() => cancel(inv)}><Icon name="x" /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...meta} onChange={setPage} />
      </section>

      {creating && <InvoiceForm onClose={() => setCreating(false)} onSaved={() => { setCreating(false); load(); }} />}
      {paying && <PayForm invoice={paying} onClose={() => setPaying(null)} onSaved={() => { setPaying(null); load(); }} />}
    </>
  );
}
