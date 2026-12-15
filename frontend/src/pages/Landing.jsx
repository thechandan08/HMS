import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import siteConfig from '../siteConfig';
import SiteIcon from '../site/SiteIcon';
import { HeroArt, MOCKS } from '../site/Mocks';
import { AdPopup, Counter, Header, TopBar, go, useReveal } from '../site/Parts';
import {
  BUILT_FOR, CHALLENGES, FAQS, FEATURES, GET_ITEMS, INSIGHTS, MODULES, PROMISES, STEPS, TRUST_FACTS,
} from '../site/data';
import '../landing.css';

const Heading = ({ eyebrow, children, sub, light }) => (
  <div className={`sec-head reveal ${light ? 'light' : ''}`}>
    {eyebrow && <span className="eyebrow">{eyebrow}</span>}
    <h2>{children}</h2>
    {sub && <p>{sub}</p>}
  </div>
);

/* ---------- hero ---------- */
function Hero({ onDemo }) {
  return (
    <section className="hero" id="top">
      <div className="hero-bg" aria-hidden="true"><i /><i /><i /></div>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="pill"><SiteIcon name="star" size={14} /> Built for hospitals and clinics</span>
          <h1>Hospital and clinic <em>management software</em></h1>
          <h3>Made for connected healthcare operations.</h3>
          <p>One system for patient records, appointments, billing, wards, lab and pharmacy. Reception, nurses and doctors all work from the same page, so nothing gets copied twice.</p>
          <div className="hero-cta">
            <button className="site-btn solid big" onClick={onDemo}><SiteIcon name="arrow" size={18} /> Book a free demo</button>
            <button className="site-btn ghost big" onClick={() => go('features')}>See what is inside</button>
          </div>
          <ul className="hero-points">
            <li><SiteIcon name="check" size={16} /> Role-based access</li>
            <li><SiteIcon name="check" size={16} /> Audit trail on every record</li>
            <li><SiteIcon name="check" size={16} /> Works on phone and desktop</li>
          </ul>
        </div>
        <HeroArt />
      </div>
    </section>
  );
}

function Strip() {
  return (
    <section className="strip">
      <div className="wrap strip-row">
        {TRUST_FACTS.map((f) => (
          <div key={f.label} className="strip-item reveal"><strong><Counter to={f.n} suffix={f.suffix} /></strong><span>{f.label}</span></div>
        ))}
      </div>
    </section>
  );
}

/* ---------- one-stop structure, with hospital / clinic switch ---------- */
function OneStop({ mode, setMode }) {
  return (
    <section className="sec" id="solutions">
      <div className="wrap">
        <div className="onestop">
          <div className="onestop-head reveal">
            <div className="big-word"><span>ONE</span><span className="plus">+</span><span>STOP</span></div>
            <p className="big-sub">Healthcare solutions</p>
            <div className="seg" role="tablist" aria-label="Type of centre">
              <button role="tab" aria-selected={mode === 'hospital'} className={mode === 'hospital' ? 'on' : ''} onClick={() => setMode('hospital')}><SiteIcon name="building" size={16} /> Hospital</button>
              <button role="tab" aria-selected={mode === 'clinic'} className={mode === 'clinic' ? 'on' : ''} onClick={() => setMode('clinic')}><SiteIcon name="clinic" size={16} /> Clinic</button>
            </div>
            <p className="seg-note">{mode === 'hospital' ? 'A hospital normally switches on every module.' : 'A clinic usually skips wards and beds, and adds other modules as it grows.'}</p>
          </div>
          <div className="mod-grid">
            {MODULES.map((m, i) => {
              const on = m[mode];
              return (
                <div key={m.id} className={`mod ${on ? '' : 'off'} ${m.live ? '' : 'soon'} reveal`} style={{ transitionDelay: `${i * 50}ms` }}>
                  <SiteIcon name={m.icon} size={30} stroke={1.5} />
                  <strong>{m.name}</strong>
                  <small>{!m.live ? 'Planned' : on ? 'Included' : 'Optional'}</small>
                </div>
              );
            })}
          </div>
          <aside className="built-for reveal">
            <h3>Healthcare software built for</h3>
            {BUILT_FOR.map((b) => (
              <div key={b.title} className="bf-item"><SiteIcon name={b.icon} size={26} stroke={1.5} />
                <div><strong>{b.title}</strong><p>{b.text}</p></div></div>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}

function Challenges() {
  return (
    <section className="sec tint" id="why">
      <div className="wrap">
        <Heading eyebrow="Problems we solve" sub="Hospitals and clinics lose time every day to the same few problems. This is how ChanduMedics deals with them.">
          One <span>hospital management system</span> for everything
        </Heading>
        <div className="chal-grid">
          {CHALLENGES.map((c, i) => (
            <article key={c.title} className="chal reveal" style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
              <span className="chal-ico"><SiteIcon name={c.icon} size={30} stroke={1.6} /></span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* cards that grow when the cursor touches them */
function Insights() {
  return (
    <section className="sec dark" id="insights">
      <div className="wrap">
        <Heading light eyebrow="Health corner" sub="Short, plain reminders our doctors give patients again and again.">
          Small habits that protect your health
        </Heading>
        <div className="grow-row">
          {INSIGHTS.map((c) => (
            <article key={c.title} className="grow-card reveal" tabIndex={0}>
              <div className="gc-top"><span className="gc-ico"><SiteIcon name={c.icon} size={26} /></span><em>{c.tag}</em></div>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
        <p className="disclaimer reveal">General awareness only. It does not replace advice from your own doctor.</p>
      </div>
    </section>
  );
}

/* ---------- feature tabs ---------- */
function Features({ tab, setTab }) {
  const f = FEATURES.find((x) => x.id === tab) || FEATURES[0];
  const Mock = MOCKS[f.id];
  return (
    <section className="sec" id="features">
      <div className="wrap">
        <Heading eyebrow="Platform features" sub="Every module shares the same patient record, so data flows between desks without anyone typing it twice.">
          Your unified <span>hospital management software</span>
        </Heading>
        <div className="tabs reveal" role="tablist">
          {FEATURES.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>{x.tab}</button>
          ))}
        </div>
        <div className="feat" key={f.id}>
          <div className="feat-mock"><Mock /></div>
          <div className="feat-text">
            <h3>{f.title}</h3>
            <p>{f.text}</p>
            <ul>{f.points.map((p) => <li key={p}><SiteIcon name="check" size={18} stroke={2.4} /> {p}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function How() {
  return (
    <section className="sec tint">
      <div className="wrap">
        <Heading sub="From the moment a patient walks in to the moment they leave, every step is written down once and shared.">
          How <span>ChanduMedics</span> works
        </Heading>
        <div className="how">
          {STEPS.map((s, i) => (
            <div key={s.n} className={`how-row ${i % 2 ? 'flip' : ''} reveal`}>
              <div className="how-card"><span className="how-num">{s.n}</span><div className="how-mid"><SiteIcon name={['users', 'doctor', 'layers'][i]} size={64} stroke={1.2} /><div className="how-chips">{s.chips.map((c) => <i key={c}>{c}</i>)}</div></div></div>
              <div className="how-text">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul>{s.points.map((p) => <li key={p}><SiteIcon name="check" size={17} stroke={2.4} /> {p}</li>)}</ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Trust() {
  return (
    <section className="sec" id="trust">
      <div className="wrap">
        <Heading eyebrow="Trust" sub="Healthcare data is personal. These are the rules the system follows, built in from the first login.">
          Built to be <span>trusted</span> with patient information
        </Heading>
        <div className="promise-grid">
          {PROMISES.map((p, i) => (
            <div key={p.title} className="promise reveal" style={{ transitionDelay: `${i * 70}ms` }}>
              <span><SiteIcon name={p.icon} size={26} /></span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
        <div className="care-note reveal">
          <SiteIcon name="heart" size={30} />
          <p><strong>Healthcare with heart and insight.</strong> Good software should be invisible. When the registers take care of themselves, the people in the hospital can give their attention to the person in front of them.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- doctors from the database ---------- */
function Doctors() {
  const [docs, setDocs] = useState(null);
  useEffect(() => {
    api.get('/public/doctors').then((r) => setDocs(r.data)).catch(() => setDocs([]));
  }, []);
  return (
    <section className="sec tint" id="doctors">
      <div className="wrap">
        <Heading eyebrow="Our doctors" sub="This list is live. It shows the active doctors added in the staff portal.">Meet the <span>care team</span></Heading>
        {docs === null ? <p className="muted-c">Loading doctors...</p> : docs.length === 0 ? (
          <p className="muted-c">Doctors will appear here once they are added in the staff portal.</p>
        ) : (
          <div className="doc-grid">
            {docs.map((d, i) => (
              <article key={d.name} className="doc reveal" style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
                <div className="doc-av">{d.name.replace('Dr. ', '').charAt(0)}</div>
                <h3>{d.name}</h3>
                <small>{d.specialization || d.department}</small>
                <p>{d.department}{d.qualification ? ` · ${d.qualification}` : ''}</p>
                <div className="doc-days">{(d.availableDays || []).map((x) => <i key={x}>{x}</i>)}</div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- demo request (saved to the database for the admin) ---------- */
function Demo() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', organisation: '', type: 'Hospital', message: '', website: '' });
  const [state, setState] = useState({ busy: false, ok: '', err: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, ok: '', err: '' });
    try {
      const { data } = await api.post('/public/enquiry', form);
      setState({ busy: false, ok: data.message, err: '' });
      setForm({ name: '', phone: '', email: '', organisation: '', type: 'Hospital', message: '', website: '' });
    } catch (err) {
      setState({ busy: false, ok: '', err: err.response?.data?.message || 'Could not send. Please call us instead.' });
    }
  };
  return (
    <section className="sec demo" id="demo">
      <div className="wrap">
        <Heading light eyebrow="Get started" sub="Ask for a demo and we will call you. You can also phone or write to us directly.">
          Ready to <span>transform your practice?</span>
        </Heading>
        <div className="get-grid">
          {GET_ITEMS.map((g) => (
            <div key={g.title} className="get reveal"><SiteIcon name={g.icon} size={28} /><strong>{g.title}</strong><p>{g.text}</p></div>
          ))}
        </div>
        <div className="demo-box reveal">
          <div className="demo-info">
            <h3>Talk to us</h3>
            <a href={`tel:${siteConfig.phoneRaw}`}><SiteIcon name="phone" size={18} /> {siteConfig.phone}</a>
            <a href={`mailto:${siteConfig.email}`}><SiteIcon name="mail" size={18} /> {siteConfig.email}</a>
            <p><SiteIcon name="pin" size={18} /> {siteConfig.address.join(', ')}</p>
          </div>
          <form onSubmit={submit} className="demo-form">
            {state.ok && <div className="f-ok" role="status">{state.ok}</div>}
            {state.err && <div className="f-err" role="alert">{state.err}</div>}
            <input className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
            <div className="f-row">
              <label>Your name *<input value={form.name} onChange={set('name')} required maxLength={80} /></label>
              <label>Phone *<input value={form.phone} onChange={set('phone')} required maxLength={20} inputMode="tel" /></label>
            </div>
            <div className="f-row">
              <label>Email<input type="email" value={form.email} onChange={set('email')} maxLength={120} /></label>
              <label>Hospital or clinic name<input value={form.organisation} onChange={set('organisation')} maxLength={120} /></label>
            </div>
            <label>We are a
              <select value={form.type} onChange={set('type')}>{['Hospital', 'Clinic', 'Clinic chain', 'Other'].map((t) => <option key={t}>{t}</option>)}</select>
            </label>
            <label>Anything we should know?<textarea rows="3" value={form.message} onChange={set('message')} maxLength={600} /></label>
            <button className="site-btn solid big" disabled={state.busy}><SiteIcon name="send" size={18} /> {state.busy ? 'Sending...' : 'Request a free demo'}</button>
          </form>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="sec" id="faq">
      <div className="wrap faq-wrap">
        <Heading eyebrow="Questions" sub="The things people ask us most.">Frequently asked <span>questions</span></Heading>
        <div className="faq">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`faq-item ${open === i ? 'open' : ''} reveal`}>
              <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}<SiteIcon name={open === i ? 'minus' : 'plus'} size={20} />
              </button>
              <div className="faq-a"><p>{f.a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer({ onProduct }) {
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <div className="foot-brand"><img src="/crest.png" alt="" width="46" height="46" /><strong>{siteConfig.name}</strong></div>
          <p>{siteConfig.name} is a hospital and clinic management system for patient records, appointments, billing, wards, lab and pharmacy.</p>
          <p className="foot-line"><SiteIcon name="pin" size={16} /> {siteConfig.address.join(', ')}</p>
          <a className="foot-line" href={`tel:${siteConfig.phoneRaw}`}><SiteIcon name="phone" size={16} /> {siteConfig.phone}</a>
          <a className="foot-line" href={`mailto:${siteConfig.email}`}><SiteIcon name="mail" size={16} /> {siteConfig.email}</a>
        </div>
        <div>
          <h4>Products</h4>
          {FEATURES.map((f) => <button key={f.id} onClick={() => onProduct(f.id)}>{f.tab}</button>)}
        </div>
        <div>
          <h4>Solutions</h4>
          <button onClick={() => go('solutions')}>Hospital management</button>
          <button onClick={() => go('solutions')}>Clinic management</button>
          <button onClick={() => go('insights')}>Health corner</button>
        </div>
        <div>
          <h4>Company</h4>
          <button onClick={() => go('why')}>Why ChanduMedics</button>
          <button onClick={() => go('doctors')}>Our doctors</button>
          <button onClick={() => go('faq')}>FAQ</button>
          <button onClick={() => go('demo')}>Contact us</button>
          <Link to="/login">Staff login</Link>
        </div>
      </div>
      <div className="foot-bottom"><div className="wrap">© {new Date().getFullYear()} {siteConfig.name}. All rights reserved. {siteConfig.tagline}.</div></div>
    </footer>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const [tab, setTab] = useState('records');
  const [mode, setMode] = useState('hospital');
  const [stuckTop, setStuckTop] = useState(false);
  useReveal();

  useEffect(() => {
    const on = () => setStuckTop(window.scrollY > 600);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const openProduct = (id) => { setTab(id); setTimeout(() => go('features'), 30); };
  const openSolution = (m) => { setMode(m); setTimeout(() => go('solutions'), 30); };
  const demo = () => go('demo');

  return (
    <div className="site">
      <TopBar user={user} />
      <Header onProduct={openProduct} onSolution={openSolution} onDemo={demo} />
      <main>
        <Hero onDemo={demo} />
        <Strip />
        <OneStop mode={mode} setMode={setMode} />
        <Challenges />
        <Insights />
        <Features tab={tab} setTab={setTab} />
        <Trust />
        <How />
        <Doctors />
        <Demo />
        <Faq />
      </main>
      <Footer onProduct={openProduct} />
      <a className="fab call" href={`tel:${siteConfig.phoneRaw}`} aria-label="Call us"><SiteIcon name="phone" size={22} /></a>
      <button className={`fab top ${stuckTop ? 'show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><SiteIcon name="up" size={22} /></button>
      <AdPopup onDemo={demo} />
    </div>
  );
}
