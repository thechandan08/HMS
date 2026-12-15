import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Empty, PageHeader, Spinner, fmtDateTime, useToast } from '../components/ui';

const TONE = { New: 'amber', Contacted: 'blue', Closed: 'green' };

export default function Enquiries() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/enquiries', { params: { status } });
      setRows(data);
      setError('');
    } catch (e) { setError(errMsg(e)); }
  }, [status]);
  useEffect(() => { load(); }, [load]);

  const mark = async (id, s) => {
    try { await api.patch(`/enquiries/${id}`, { status: s }); toast(`Marked ${s.toLowerCase()}`); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <>
      <PageHeader title="Website enquiries" subtitle="Demo requests sent from the public website" />
      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {Object.keys(TONE).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty text="No enquiries yet" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Who</th><th>Contact</th><th>Type</th><th>Message</th><th>Status</th><th /></tr></thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e._id}>
                    <td><strong>{e.name}</strong><small>{e.organisation || '-'} · {fmtDateTime(e.createdAt)}</small></td>
                    <td><a href={`tel:${e.phone}`}>{e.phone}</a>{e.email && <small>{e.email}</small>}</td>
                    <td>{e.type}</td>
                    <td style={{ maxWidth: 260 }}>{e.message || '-'}</td>
                    <td><Badge tone={TONE[e.status]}>{e.status}</Badge></td>
                    <td className="row-actions wrap">
                      {e.status === 'New' && <button className="btn ghost sm" onClick={() => mark(e._id, 'Contacted')}>Contacted</button>}
                      {e.status !== 'Closed' && <button className="btn ghost sm" onClick={() => mark(e._id, 'Closed')}>Close</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
