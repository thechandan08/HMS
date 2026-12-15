// Small illustrative screens drawn with HTML/CSS (sample data only), used in the feature tabs and hero.
import SiteIcon from './SiteIcon';

const Win = ({ title, children }) => (
  <div className="mock">
    <div className="mock-bar"><i /><i /><i /><span>{title}</span></div>
    <div className="mock-body">{children}</div>
    <small className="mock-note">Sample data for illustration</small>
  </div>
);

const Chip = ({ tone = 'blue', children }) => <span className={`mchip ${tone}`}>{children}</span>;

export const MOCKS = {
  records: () => (
    <Win title="Patient record">
      <div className="m-head"><div className="m-avatar">R</div>
        <div><strong>Ravi Kumar</strong><small>PT-000123 · 45 yrs · Male · B+</small></div></div>
      <div className="m-warn"><SiteIcon name="shield" size={14} /> Allergy: Penicillin</div>
      <ul className="m-timeline">
        <li><b>Today</b> Cardiology consultation <Chip>Scheduled</Chip></li>
        <li><b>12 Oct</b> Blood sugar (fasting) <Chip tone="green">Result ready</Chip></li>
        <li><b>02 Sep</b> Invoice INV-000045 <Chip tone="green">Paid</Chip></li>
      </ul>
    </Win>
  ),
  appointments: () => (
    <Win title="Today’s appointments">
      {[['09:00', 'Sita Devi', 'Dr. Nair', 'Scheduled', 'blue'], ['09:30', 'Arjun Patel', 'Dr. Sharma', 'Completed', 'green'], ['10:00', 'Lakshmi Rao', 'Dr. Das', 'Scheduled', 'blue'], ['10:30', 'Mohan Lal', 'Dr. Verma', 'Cancelled', 'red']].map((r) => (
        <div className="m-row" key={r[0]}><b>{r[0]}</b><span>{r[1]}<small>{r[2]}</small></span><Chip tone={r[4]}>{r[3]}</Chip></div>
      ))}
      <div className="m-slot"><SiteIcon name="clock" size={14} /> 09:00 with Dr. Nair is already booked</div>
    </Win>
  ),
  billing: () => (
    <Win title="Invoice INV-000045">
      {[['Consultation', '₹800'], ['Complete Blood Count', '₹350'], ['Paracetamol x 10', '₹20']].map((r) => (
        <div className="m-line" key={r[0]}><span>{r[0]}</span><b>{r[1]}</b></div>
      ))}
      <div className="m-line total"><span>Total</span><b>₹1,170</b></div>
      <div className="m-pay"><Chip tone="green">Paid · UPI</Chip></div>
    </Win>
  ),
  pharmacy: () => (
    <Win title="Pharmacy stock">
      {[['Paracetamol 500mg', 80, ''], ['Amoxicillin 250mg', 55, ''], ['Metformin 500mg', 18, 'low'], ['ORS Sachet', 8, 'low']].map((r) => (
        <div className="m-stock" key={r[0]}><span>{r[0]}</span>
          <div className="m-bar2"><div className={r[2]} style={{ width: `${r[1]}%` }} /></div>
          {r[2] ? <Chip tone="red">Low</Chip> : <Chip tone="green">OK</Chip>}</div>
      ))}
    </Win>
  ),
  lab: () => (
    <Win title="Lab orders">
      {[['LAB-000012', 'Lipid Profile', 3], ['LAB-000013', 'Chest X-Ray', 2], ['LAB-000014', 'Urine Routine', 1]].map((r) => (
        <div className="m-lab" key={r[0]}><span><b>{r[0]}</b> {r[1]}</span>
          <div className="m-steps">{['Ordered', 'Sample', 'Result'].map((s, i) => <em key={s} className={i < r[2] ? 'on' : ''}>{s}</em>)}</div></div>
      ))}
    </Win>
  ),
  wards: () => (
    <Win title="General Ward A · 20 beds">
      <div className="m-beds">{Array.from({ length: 20 }, (_, i) => <span key={i} className={[1, 2, 4, 5, 8, 9, 10, 13, 15, 17, 18].includes(i) ? 'busy' : ''}>{i + 1}</span>)}</div>
      <div className="m-legend"><i className="busy" /> Occupied <i /> Free · 9 beds free</div>
    </Win>
  ),
  reports: () => (
    <Win title="Dashboard">
      <div className="m-kpis"><div><b>124</b><small>Patients</small></div><div><b>18</b><small>Today</small></div><div><b>23/44</b><small>Beds</small></div></div>
      <div className="m-chart">{[30, 55, 40, 70, 62, 85, 48].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
      <div className="m-audit"><SiteIcon name="shield" size={13} /> Nancy opened PT-000123 · 10:42</div>
    </Win>
  ),
};

// Laptop + phone + floating cards for the hero
export function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="laptop">
        <div className="laptop-screen">
          <div className="ls-side"><i /><i /><i /><i /><i /></div>
          <div className="ls-main">
            <div className="ls-kpis"><div><b>124</b><small>Patients</small></div><div><b>18</b><small>Today</small></div><div><b>9</b><small>Free beds</small></div></div>
            <div className="ls-chart">{[35, 60, 45, 75, 58, 88, 52].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }} />)}</div>
            <div className="ls-rows"><span /><span /><span /></div>
          </div>
        </div>
        <div className="laptop-base" />
      </div>
      <div className="phone">
        <div className="phone-top" />
        <strong>Book a visit</strong>
        <div className="p-day"><i>Mon</i><i className="on">Tue</i><i>Wed</i></div>
        <div className="p-slots"><i>09:00</i><i className="on">09:30</i><i>10:00</i><i>10:30</i></div>
        <div className="p-btn">Confirm</div>
      </div>
      <div className="float f1"><SiteIcon name="flask" size={16} /> Lab result ready</div>
      <div className="float f2"><SiteIcon name="bed" size={16} /> Bed 12 is free</div>
      <div className="float f3"><SiteIcon name="check" size={16} /> Invoice paid</div>
    </div>
  );
}
