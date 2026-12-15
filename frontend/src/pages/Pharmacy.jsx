import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Badge, Empty, Field, Modal, PageHeader, Spinner, fmtDate, fmtMoney, useDebounce, useToast } from '../components/ui';

const BLANK = { name: '', category: 'General', price: 0, stock: 0, reorderLevel: 20, expiryDate: '', isActive: true };

function MedicineForm({ initial, onSaved, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({ ...BLANK, ...initial, expiryDate: initial?.expiryDate ? initial.expiryDate.slice(0, 10) : '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock), reorderLevel: Number(form.reorderLevel) };
      if (!body.expiryDate) delete body.expiryDate;
      if (initial?._id) await api.put(`/pharmacy/${initial._id}`, body);
      else await api.post('/pharmacy', body);
      toast(initial?._id ? 'Medicine updated' : 'Medicine added');
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial?._id ? 'Edit medicine' : 'Add medicine'} onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        {error && <div className="alert error full">{error}</div>}
        <Field label="Medicine name *"><input value={form.name} onChange={set('name')} required maxLength={120} /></Field>
        <Field label="Category"><input value={form.category} onChange={set('category')} /></Field>
        <Field label="Price per unit (₹)"><input type="number" min="0" step="0.5" value={form.price} onChange={set('price')} /></Field>
        <Field label="Stock in hand"><input type="number" min="0" value={form.stock} onChange={set('stock')} /></Field>
        <Field label="Reorder level" hint="Flagged as low stock at or below this number"><input type="number" min="0" value={form.reorderLevel} onChange={set('reorderLevel')} /></Field>
        <Field label="Expiry date"><input type="date" value={form.expiryDate} onChange={set('expiryDate')} /></Field>
        <div className="form-actions full">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Pharmacy() {
  const { user } = useAuth();
  const toast = useToast();
  const canEdit = ['admin', 'nurse'].includes(user.role);
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState('');
  const [low, setLow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const q = useDebounce(search);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/pharmacy', { params: { search: q, low } });
      setRows(data);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [q, low]);
  useEffect(() => { load(); }, [load]);

  const adjust = async (m) => {
    const v = window.prompt(`Change stock for ${m.name}.\nType +50 to add, or -5 to remove.`, '+10');
    if (v === null) return;
    try {
      await api.patch(`/pharmacy/${m._id}/stock`, { change: Number(v) });
      toast('Stock updated');
      load();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };
  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.name}?`)) return;
    try { await api.delete(`/pharmacy/${m._id}`); toast('Medicine deleted'); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  const expiring = (d) => d && new Date(d) < new Date(Date.now() + 60 * 864e5);

  return (
    <>
      <PageHeader title="Pharmacy and stock" subtitle="Medicines in hand, low-stock warnings and expiry dates">
        {canEdit && <button className="btn primary" onClick={() => setEditing({})}><Icon name="plus" /> Add medicine</button>}
      </PageHeader>
      <div className="toolbar">
        <div className="search"><Icon name="search" />
          <input placeholder="Search medicine or category" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <label className="check"><input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} /> Low stock only</label>
      </div>
      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty text="No medicines found" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Medicine</th><th>Category</th><th>Price</th><th>Stock</th><th>Expiry</th>{canEdit && <th>Actions</th>}</tr></thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m._id}>
                    <td><strong>{m.name}</strong></td>
                    <td>{m.category}</td>
                    <td>{fmtMoney(m.price)}</td>
                    <td>
                      {m.stock} {m.stock <= m.reorderLevel && <Badge tone="red">Low</Badge>}
                    </td>
                    <td>{m.expiryDate ? <>{fmtDate(m.expiryDate)} {expiring(m.expiryDate) && <Badge tone="amber">Soon</Badge>}</> : '-'}</td>
                    {canEdit && (
                      <td className="row-actions wrap">
                        <button className="btn ghost sm" onClick={() => adjust(m)}>Stock +/-</button>
                        <button className="btn ghost sm" onClick={() => setEditing(m)}><Icon name="edit" size={14} /></button>
                        {user.role === 'admin' && <button className="btn ghost sm danger" onClick={() => remove(m)}><Icon name="trash" size={14} /></button>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {editing && <MedicineForm initial={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}
