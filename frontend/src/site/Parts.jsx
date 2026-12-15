import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import siteConfig from '../siteConfig';
import SiteIcon from './SiteIcon';
import { PRODUCT_MENU, SOLUTIONS_MENU } from './data';

export const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/* ---------- top contact bar ---------- */
export function TopBar({ user }) {
  return (
    <div className="topbar-site">
      <div className="wrap topbar-row">
        <span className="tb-note"><SiteIcon name="pulse" size={14} /> {siteConfig.tagline}</span>
        <div className="tb-right">
          <a href={`tel:${siteConfig.phoneRaw}`}><SiteIcon name="phone" size={14} /> {siteConfig.phone}</a>
          <a href={`mailto:${siteConfig.email}`}><SiteIcon name="mail" size={14} /> {siteConfig.email}</a>
          <Link to={user ? '/dashboard' : '/login'} className="tb-login"><SiteIcon name="lock" size={14} /> {user ? 'Dashboard' : 'Login'}</Link>
        </div>
      </div>
    </div>
  );
}

/* ---------- sticky header + click-to-open mega menus ---------- */
export function Header({ onProduct, onSolution, onDemo }) {
  const [menu, setMenu] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [stuck, setStuck] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 40);
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(null); };
    const onKey = (e) => e.key === 'Escape' && setMenu(null);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('mousedown', onDoc); window.removeEventListener('keydown', onKey); };
  }, []);

  const toggle = (m) => setMenu(menu === m ? null : m);
  const close = () => { setMenu(null); setMobile(false); };

  return (
    <header className={`site-header ${stuck ? 'stuck' : ''}`} ref={ref}>
      <div className="wrap site-header-row">
        <a href="#top" className="site-brand" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); close(); }}>
          <img src="/crest.png" alt="" width="46" height="46" />
          <span><strong>{siteConfig.name}</strong><small>Connected healthcare</small></span>
        </a>
        <nav className={`site-nav ${mobile ? 'open' : ''}`} aria-label="Main">
          <button className={`nav-btn ${menu === 'products' ? 'on' : ''}`} aria-expanded={menu === 'products'} onClick={() => toggle('products')}>
            Products <SiteIcon name="down" size={15} />
          </button>
          <button className={`nav-btn ${menu === 'solutions' ? 'on' : ''}`} aria-expanded={menu === 'solutions'} onClick={() => toggle('solutions')}>
            Solutions <SiteIcon name="down" size={15} />
          </button>
          <a href="#why" onClick={() => { close(); go('why'); }}>Why us</a>
          <a href="#doctors" onClick={() => { close(); go('doctors'); }}>Doctors</a>
          <a href="#faq" onClick={() => { close(); go('faq'); }}>FAQ</a>
          <button className="site-btn solid" onClick={() => { close(); onDemo(); }}><SiteIcon name="arrow" size={16} /> Book a free demo</button>
        </nav>
        <button className="site-burger" aria-label="Menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
          <SiteIcon name={mobile ? 'x' : 'menu'} size={24} />
        </button>
      </div>

      <div className={`mega ${menu ? 'open' : ''}`} aria-hidden={!menu}>
        {menu === 'products' && (
          <div className="wrap mega-grid">
            {PRODUCT_MENU.map((col) => (
              <div key={col.group}>
                <h4>{col.group}</h4>
                {col.items.map((it) => (
                  <button key={it.label} className={`mega-item ${it.soon ? 'soon' : ''}`} disabled={it.soon}
                    onClick={() => { close(); it.href ? go(it.href.slice(1)) : onProduct(it.tab); }}>
                    <SiteIcon name={it.icon} size={18} /> <span>{it.label}</span>
                    {it.soon && <em>Planned</em>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
        {menu === 'solutions' && (
          <div className="wrap mega-grid two">
            <div>
              <h4>By type of care centre</h4>
              {SOLUTIONS_MENU.map((it) => (
                <button key={it.label} className={`mega-item ${it.soon ? 'soon' : ''}`} disabled={it.soon}
                  onClick={() => { close(); onSolution(it.mode); }}>
                  <SiteIcon name={it.icon} size={18} /> <span>{it.label}</span>{it.soon && <em>Planned</em>}
                </button>
              ))}
            </div>
            <div className="mega-note">
              <h4>Not sure what you need?</h4>
              <p>Tell us how many doctors and beds you have and we will suggest which modules to switch on first.</p>
              <button className="site-btn solid small" onClick={() => { close(); onDemo(); }}>Talk to us</button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/* ---------- popup ad that opens a moment after the site loads ---------- */
export function AdPopup({ onDemo }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('cm_ad_seen') === '1'; } catch { /* storage blocked */ }
    if (seen) return undefined;
    const t = setTimeout(() => { setOpen(true); requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); }, 1400);
    return () => clearTimeout(t);
  }, []);

  const close = (andDemo) => {
    setShown(false);
    try { sessionStorage.setItem('cm_ad_seen', '1'); } catch { /* ignore */ }
    setTimeout(() => { setOpen(false); if (andDemo) onDemo(); }, 380);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && close(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;
  return (
    <div className={`ad-back ${shown ? 'in' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
      <div className="ad" role="dialog" aria-modal="true" aria-label="ChanduMedics offer">
        <button className="ad-x" onClick={() => close(false)} aria-label="Close"><SiteIcon name="x" size={18} /></button>
        <div className="ad-orb o1" /><div className="ad-orb o2" />
        <img className="ad-logo" src="/crest.png" alt="" width="64" height="64" />
        <h2 className="ad-title">ChanduMedics: your complete HMS solution</h2>
        <p className="ad-sub">Streamlining hospital operations and <b>elevating patient care.</b></p>
        <div className="ad-cols">
          <div className="ad-left">
            <span className="ad-dot blue">ABDM-ready (on our roadmap)</span>
            <div className="ad-mini"><SiteIcon name="file" size={26} /><SiteIcon name="shield" size={26} /></div>
            <span className="ad-dot green">Smart patient records</span>
            <div className="ad-mini"><SiteIcon name="mobile" size={26} /><SiteIcon name="users" size={26} /></div>
          </div>
          <div className="ad-center">
            <div className="ad-hub">
              <SiteIcon name="building" size={46} stroke={1.5} />
              {['doctor', 'users', 'heart', 'pulse', 'shield'].map((n, i) => <span key={n} className={`sat s${i}`}><SiteIcon name={n} size={18} /></span>)}
            </div>
          </div>
          <div className="ad-right">
            <span className="ad-dot teal">Integrated modules</span>
            <div className="ad-mods">
              {[['calendar', 'OPD'], ['bed', 'IPD'], ['pill', 'Pharmacy'], ['flask', 'Lab']].map(([i, t]) => (
                <div key={t}><SiteIcon name={i} size={22} /><small>{t}</small></div>
              ))}
            </div>
            <button className="site-btn solid big" onClick={() => close(true)}>Request a free demo</button>
            {siteConfig.offer && <small className="ad-offer">{siteConfig.offer}</small>}
          </div>
        </div>
        <div className="ad-foot"><span>chandumedics.com</span><span>Connecting care, empowering health.</span></div>
        <svg className="ad-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30 Q 75 0 150 30 T 300 30 T 450 30 T 600 30 T 750 30 T 900 30 T 1050 30 T 1200 30 V60 H0Z" />
        </svg>
        <svg className="ad-ecg" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 H120 L135 20 L145 4 L160 36 L172 14 L180 20 H330 L345 20 L355 4 L370 36 L382 14 L390 20 H600" />
        </svg>
      </div>
    </div>
  );
}

/* ---------- count-up numbers and scroll reveal ---------- */
export function Counter({ to, suffix = '' }) {
  const [v, setV] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setV(to); return undefined; }
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / 1200, 1);
        setV(Math.round(to * (1 - (1 - p) ** 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
}
