import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Empty, Spinner, StatusBadge, fmtMoney } from '../components/ui';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// "Mr. Chandan" or "Dr. Anil Sharma" should greet as Chandan / Anil, not "Mr." / "Dr."
const TITLES = /^(mr|mrs|ms|miss|dr|prof|shri|smt)\.?$/i;
const firstName = (full = '') => {
  const parts = full.trim().split(/\s+/);
  return parts.find((w) => !TITLES.test(w)) || parts[0] || '';
};

// Numbers count up once when the card appears. Skipped for people who prefer less motion.
function Num({ value, money }) {
  const [shown, setShown] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || value === 0) { setShown(value); return undefined; }
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / 900);
      setShown(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return <>{money ? fmtMoney(shown) : shown}</>;
}

function MCard({ to, icon, tone, tag, label, children, i }) {
  return (
    <Link to={to} className={`mcard ${tone}`} style={{ '--i': i }}>
      <div className="mcard-top">
        <span className="mcard-icon"><Icon name={icon} size={20} /></span>
        <span className="mcard-tag">{tag}</span>
      </div>
      <strong>{children}</strong>
      <span className="mcard-label">{label}</span>
    </Link>
  );
}

function Ring({ pct }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 130 130" role="img" aria-label={`${pct}% of beds in use`}>
      <defs>
        <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14a39a" /><stop offset="1" stopColor="#1570ef" />
        </linearGradient>
      </defs>
      <circle cx="65" cy="65" r={r} className="ring-track" />
      <circle cx="65" cy="65" r={r} className="ring-fill" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - pct / 100) }} />
      <text x="65" y="63" textAnchor="middle" className="ring-num">{pct}%</text>
      <text x="65" y="82" textAnchor="middle" className="ring-sub">beds in use</text>
    </svg>
  );
}

const ACTIONS = [
  { to: '/patients', label: 'Register patient', icon: 'plus', roles: ['admin', 'nurse', 'receptionist'], primary: true },
  { to: '/appointments', label: 'Book appointment', icon: 'calendar', roles: ['admin', 'receptionist'] },
  { to: '/wards', label: 'Admit to ward', icon: 'bed', roles: ['admin', 'nurse'] },
  { to: '/appointments', label: 'My appointments', icon: 'calendar', roles: ['doctor'], primary: true },
  { to: '/patients', label: 'Patient records', icon: 'patients', roles: ['doctor'] },
  { to: '/lab', label: 'Lab orders', icon: 'flask', roles: ['doctor', 'nurse'] },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [stamp, setStamp] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const r = await api.get('/dashboard');
      setData(r.data);
      setStamp(new Date());
      setError('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (error && !data) return <div className="alert error">{error}</div>;
  if (!data) return <Spinner />;

  const max = Math.max(1, ...data.week.map((d) => d.count));
  const weekTotal = data.week.reduce((n, d) => n + d.count, 0);
  const pct = data.beds.total ? Math.round((data.beds.used / data.beds.total) * 100) : 0;
  const actions = ACTIONS.filter((a) => a.roles.includes(user.role));
  const attention = [];
  if (data.lowStock > 0) attention.push({ to: '/pharmacy', icon: 'pill', text: `${data.lowStock} medicine${data.lowStock > 1 ? 's are' : ' is'} at or below reorder level`, tag: 'Restock' });
  if (data.labPending > 0) attention.push({ to: '/lab', icon: 'flask', text: `${data.labPending} lab test${data.labPending > 1 ? 's are' : ' is'} waiting for a result`, tag: 'Lab' });
  if (data.billing?.pendingCount > 0) attention.push({ to: '/billing', icon: 'billing', text: `${data.billing.pendingCount} unpaid bill${data.billing.pendingCount > 1 ? 's' : ''} worth ${fmtMoney(data.billing.pending)}`, tag: 'Billing' });
  if (data.beds.total > 0 && pct >= 90) attention.push({ to: '/wards', icon: 'bed', text: `Beds are ${pct}% full`, tag: 'Capacity' });

  let i = 0;
  const cards = [
    <MCard key="p" i={i++} to="/patients" icon="patients" tone="sky" tag="Records" label="Total patients"><Num value={data.patients} /></MCard>,
    <MCard key="a" i={i++} to="/wards" icon="bed" tone="amber" tag="Live" label="Admitted now"><Num value={data.admitted} /></MCard>,
    <MCard key="d" i={i++} to="/doctors" icon="doctors" tone="mint" tag="On duty" label="Active doctors"><Num value={data.doctors} /></MCard>,
    <MCard key="t" i={i++} to="/appointments" icon="calendar" tone="violet" tag="Today" label="Appointments today"><Num value={data.todayAppts} /></MCard>,
    <MCard key="b" i={i++} to="/wards" icon="bed" tone="teal" tag="Occupancy" label="Beds in use"><Num value={data.beds.used} /> / {data.beds.total}</MCard>,
    <MCard key="l" i={i++} to="/lab" icon="flask" tone="violet" tag="Pending" label="Lab tests pending"><Num value={data.labPending} /></MCard>,
    <MCard key="s" i={i++} to="/pharmacy" icon="pill" tone={data.lowStock ? 'alert' : 'mint'} tag={data.lowStock ? 'Restock' : 'All good'} label="Low-stock medicines"><Num value={data.lowStock} /></MCard>,
  ];
  if (data.billing) {
    cards.push(
      <MCard key="r" i={i++} to="/billing" icon="money" tone="mint" tag="Collected" label="Revenue collected"><Num value={data.billing.revenue} money /></MCard>,
      <MCard key="u" i={i++} to="/billing" icon="billing" tone={data.billing.pendingCount ? 'alert' : 'sky'} tag="Due" label={`Pending bills (${data.billing.pendingCount})`}><Num value={data.billing.pending} money /></MCard>,
    );
  }

  return (
    <>
      <section className="dash-hero">
        <i className="dh-orb a" /><i className="dh-orb b" />
        <div className="dh-main">
          <span className="dh-pill"><Icon name="sparkle" size={14} /> ChanduMedics · {user.role}</span>
          <h1>{greeting()}, <span>{firstName(user.name)}</span></h1>
          <p>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}. Here is how the hospital looks right now.</p>
          <div className="dh-progress">
            <div className="dh-bar"><i style={{ width: `${pct}%` }} /></div>
            <span>{data.beds.total ? `Bed occupancy ${pct}% (${data.beds.used} of ${data.beds.total})` : 'No wards set up yet'}</span>
            <Link to="/wards">{data.beds.total ? 'Open wards' : 'Set up wards'} <Icon name="arrow" size={14} /></Link>
          </div>
        </div>
        <div className="dh-actions">
          {actions.map((a) => (
            <Link key={a.label} to={a.to} className={`dh-btn ${a.primary ? 'primary' : ''}`}>
              <Icon name={a.icon} size={17} /> {a.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="sec-label">
        <span><Icon name="trend" size={15} /> Today at a glance</span>
        <button className="refresh" onClick={load} disabled={busy} aria-label="Refresh numbers">
          <Icon name="refresh" size={14} /> {busy ? 'Updating' : `Updated ${stamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`}
        </button>
      </div>
      {error && <div className="alert error">{error}</div>}
      <div className="mcards">{cards}</div>

      <div className="grid-2">
        <section className="card chart-card">
          <div className="card-title">
            <h3>Appointments, last 7 days</h3>
            <span className="soft-pill">{weekTotal} in total</span>
          </div>
          <div className="bars">
            {data.week.map((d, n) => (
              <div className="bar-col" key={d.date}>
                <span className="bar-val">{d.count}</span>
                <div className={`bar ${n === data.week.length - 1 ? 'today' : ''}`} style={{ height: `${(d.count / max) * 100}%`, '--i': n }} title={`${d.count} on ${d.date}`} />
                <span className="bar-label">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-title"><h3>Today's upcoming appointments</h3><Link className="more" to="/appointments">See all</Link></div>
          {data.upcoming.length === 0 ? (
            <Empty text="No scheduled appointments left today" />
          ) : (
            <ul className="list">
              {data.upcoming.map((a) => (
                <li key={a._id}>
                  <span className="time-pill">{a.timeSlot}</span>
                  <div>
                    <strong>{a.patient?.name || 'Unknown patient'}</strong>
                    <small>{a.doctor?.name} · {a.doctor?.department}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid-2 even">
        <section className="card">
          <div className="card-title"><h3>Needs attention</h3><span className={`soft-pill ${attention.length ? 'warn' : ''}`}>{attention.length ? `${attention.length} item${attention.length > 1 ? 's' : ''}` : 'All clear'}</span></div>
          {attention.length === 0 ? (
            <div className="allclear"><span><Icon name="check" size={22} /></span><div><strong>Nothing needs you right now</strong><small>Stock, lab and billing are all in order.</small></div></div>
          ) : (
            <ul className="attn">
              {attention.map((a) => (
                <li key={a.tag}>
                  <Link to={a.to}>
                    <span className="attn-ico"><Icon name={a.icon} size={18} /></span>
                    <span className="attn-text">{a.text}</span>
                    <span className="attn-tag">{a.tag}</span>
                    <Icon name="arrow" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card ring-card">
          <div className="card-title"><h3>Bed occupancy</h3><Link className="more" to="/wards">Wards</Link></div>
          {data.beds.total ? (
            <div className="ring-row">
              <Ring pct={pct} />
              <ul className="ring-legend">
                <li><i className="used" /> In use <strong>{data.beds.used}</strong></li>
                <li><i className="free" /> Free <strong>{data.beds.total - data.beds.used}</strong></li>
                <li><i className="all" /> Total beds <strong>{data.beds.total}</strong></li>
              </ul>
            </div>
          ) : (
            <Empty text="Add a ward to start tracking beds" />
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-title"><h3>Recently registered patients</h3><Link className="more" to="/patients">All patients</Link></div>
        {data.recentPatients.length === 0 ? (
          <Empty text="No patients registered yet" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Age</th><th>Gender</th><th>Status</th></tr></thead>
              <tbody>
                {data.recentPatients.map((p) => (
                  <tr key={p._id}>
                    <td><code>{p.patientId}</code></td>
                    <td>{p.name}</td>
                    <td>{p.age}</td>
                    <td>{p.gender}</td>
                    <td><StatusBadge value={p.status} /></td>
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
