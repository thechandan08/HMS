import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import Icon from '../components/Icon';
import { Badge, Empty, PageHeader, Pagination, Spinner, fmtDateTime, useDebounce } from '../components/ui';

export default function AuditLogs() {
  const [rows, setRows] = useState(null);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [failedOnly, setFailedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const q = useDebounce(search);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/audit', { params: { search: q, success: failedOnly ? 'false' : undefined, page, limit: 20 } });
      setRows(data.data);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [q, failedOnly, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [q, failedOnly]);

  return (
    <>
      <PageHeader title="Audit logs" subtitle="A permanent record of who did what, and when. Failed logins and suspicious events are highlighted." />

      <div className="toolbar">
        <div className="search">
          <Icon name="search" />
          <input placeholder="Search action, user or details" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <label className="check">
          <input type="checkbox" checked={failedOnly} onChange={(e) => setFailedOnly(e.target.checked)} /> Failed / blocked only
        </label>
        <button className="btn ghost sm" onClick={load}>Refresh</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      <section className="card flush">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty text="No log entries" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Details</th><th>IP address</th></tr></thead>
              <tbody>
                {rows.map((l) => (
                  <tr key={l._id} className={l.success ? '' : 'fail'}>
                    <td>{fmtDateTime(l.createdAt)}</td>
                    <td><strong>{l.userName || '-'}</strong><small>{l.email}</small></td>
                    <td><Badge tone={l.success ? 'blue' : 'red'}>{l.action}</Badge></td>
                    <td>{l.details || '-'}</td>
                    <td><code>{l.ip}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...meta} onChange={setPage} />
      </section>
    </>
  );
}
