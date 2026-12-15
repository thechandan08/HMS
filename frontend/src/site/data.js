// All text for the public website. Edit here, no need to touch the layout code.

// Products menu (columns) -> each item opens the matching tab in the feature section.
export const PRODUCT_MENU = [
  { group: 'Patient facing', items: [
    { label: 'Appointments & queue', tab: 'appointments', icon: 'calendar' },
    { label: 'Patient registration', tab: 'records', icon: 'users' },
    { label: 'Online demo request', href: '#demo', icon: 'send' },
  ] },
  { group: 'Clinical', items: [
    { label: 'Electronic patient records', tab: 'records', icon: 'file' },
    { label: 'Laboratory (LIMS)', tab: 'lab', icon: 'flask' },
    { label: 'In-patient: wards & beds', tab: 'wards', icon: 'bed' },
    { label: 'Telemedicine', soon: true, icon: 'video' },
  ] },
  { group: 'Operations', items: [
    { label: 'Billing & invoices', tab: 'billing', icon: 'bill' },
    { label: 'Pharmacy & stock', tab: 'pharmacy', icon: 'pill' },
    { label: 'Reports & audit trail', tab: 'reports', icon: 'chart' },
    { label: 'Staff roles & access', tab: 'reports', icon: 'shield' },
  ] },
];

export const SOLUTIONS_MENU = [
  { label: 'Hospital management', mode: 'hospital', icon: 'building' },
  { label: 'Clinic management', mode: 'clinic', icon: 'clinic' },
  { label: 'Multi-branch groups', soon: true, icon: 'layers' },
];

// "Structure" grid. hospital/clinic say which modules each setup normally switches on.
export const MODULES = [
  { id: 'opd', name: 'OPD & Appointments', icon: 'calendar', hospital: true, clinic: true, live: true },
  { id: 'records', name: 'Patient Records', icon: 'file', hospital: true, clinic: true, live: true },
  { id: 'billing', name: 'Billing', icon: 'bill', hospital: true, clinic: true, live: true },
  { id: 'ipd', name: 'Wards & Beds (IPD)', icon: 'bed', hospital: true, clinic: false, live: true },
  { id: 'lab', name: 'Laboratory', icon: 'flask', hospital: true, clinic: true, live: true },
  { id: 'pharmacy', name: 'Pharmacy & Stock', icon: 'pill', hospital: true, clinic: true, live: true },
  { id: 'reports', name: 'Revenue & Reports', icon: 'chart', hospital: true, clinic: true, live: true },
  { id: 'tele', name: 'Telemedicine', icon: 'video', hospital: true, clinic: true, live: false },
  { id: 'multi', name: 'Multi-location', icon: 'layers', hospital: true, clinic: false, live: false },
];

export const BUILT_FOR = [
  { icon: 'building', title: 'Hospitals', text: 'OPD, wards and beds, lab, pharmacy and billing in one login, with staff roles for each desk.' },
  { icon: 'clinic', title: 'Clinics', text: 'Appointments, records, billing and a small pharmacy without the weight of a full hospital system.' },
  { icon: 'doctor', title: 'Solo doctors', text: 'A simple patient register and appointment diary that you can start using on day one.' },
];

export const CHALLENGES = [
  { icon: 'layers', title: 'Too many separate registers', text: 'Patients, bills, lab slips and stock sit in different books. Here they sit in one place and match.' },
  { icon: 'calendar', title: 'Double bookings and long waits', text: 'The appointment screen will not let two patients take the same doctor and slot.' },
  { icon: 'file', title: 'Paper files that go missing', text: 'Every visit, allergy and result is saved against one patient ID that never changes.' },
  { icon: 'pill', title: 'Medicines that run out quietly', text: 'Stock below the reorder level is flagged, and medicines close to expiry are marked.' },
  { icon: 'shield', title: 'Nobody knows who opened a file', text: 'Every login and every patient record opened is written to an audit log with a name.' },
  { icon: 'bill', title: 'Bills that do not add up', text: 'Invoice totals are worked out on the server, so a changed number on a screen cannot change a bill.' },
];

export const FEATURES = [
  { id: 'records', tab: 'Patient records', title: 'One patient ID, one complete record',
    text: 'Register a patient once. After that the same record is used for appointments, tests, admission and bills, so nobody has to ask the same questions again.',
    points: ['Automatic patient IDs such as PT-000123', 'Allergies shown as a warning on the record', 'Blood group, history and emergency contact', 'Search by name, phone or ID in a moment'] },
  { id: 'appointments', tab: 'Appointments', title: 'Appointment booking that stops double bookings',
    text: 'Reception books a patient with a doctor for a date and time slot. If the slot is taken the system says so, so there are no clashes at the door.',
    points: ['Doctor-wise slots with availability days', 'Complete or cancel with one click', 'Today’s schedule on the dashboard', 'Filters by date, doctor and status'] },
  { id: 'billing', tab: 'Billing', title: 'Itemised bills you can trust',
    text: 'Add consultation, tests and medicines as line items. The total is calculated on the server and payment is recorded against the invoice.',
    points: ['Invoice numbers like INV-000045', 'Collect payment or cancel an invoice', 'Paid and unpaid totals for the admin', 'Only admin and reception can see billing'] },
  { id: 'pharmacy', tab: 'Pharmacy & stock', title: 'Pharmacy stock that warns you early',
    text: 'Keep a list of medicines with price, stock in hand and a reorder level. Add or remove stock and see what is running low.',
    points: ['Low-stock badge at the reorder level', 'Expiry dates flagged 60 days ahead', 'Stock can never go below zero', 'Every stock change is logged'] },
  { id: 'lab', tab: 'Laboratory', title: 'Lab orders from request to result',
    text: 'Doctors and nurses order a test, the sample is marked as collected, and the result is typed in against the same order and patient.',
    points: ['Order IDs like LAB-000012', 'Ordered, sample collected, completed', 'Result saved with the order', 'Filter by status to see what is pending'] },
  { id: 'wards', tab: 'Wards & beds', title: 'Know which beds are free right now',
    text: 'Set up wards with a number of beds. Admit a patient and a free bed is assigned. Discharge and the bed is open again.',
    points: ['Live free and occupied bed count', 'A patient cannot be admitted twice', 'Admission and discharge times recorded', 'Daily charge per ward'] },
  { id: 'reports', tab: 'Reports & audit', title: 'A dashboard and a trail of who did what',
    text: 'The dashboard shows patients, today’s appointments, beds in use, pending tests and low stock. Admins can read the audit log.',
    points: ['Seven-day appointment chart', 'Role-based access for every page', 'Login and failed-login history', 'Record views and edits with names'] },
];

export const STEPS = [
  { n: '01', title: 'Register every patient once', text: 'The front desk creates the record with a photo-ID check. Appointments, tests and bills are all tied to it from then on.',
    chips: ['PT-000123', 'Allergy noted', 'ID checked'], points: ['One patient ID for life', 'Allergy warnings from the first visit', 'No duplicate entry between desks'] },
  { n: '02', title: 'Doctors see the full picture', text: 'Before a consultation the doctor can open the history, earlier results and notes from the same screen.',
    chips: ['History', 'Lab order', 'Admit'], points: ['History in one place', 'Order lab tests directly', 'Admit a patient without re-entering details'] },
  { n: '03', title: 'Everything stays connected', text: 'A lab order, a medicine and an invoice all point to the same patient, so the bill, the stock and the record agree.',
    chips: ['LAB-000012', 'Stock -2', 'INV-000045'], points: ['Billing matches what was done', 'Stock changes are traced', 'Reports come from real entries'] },
];

export const INSIGHTS = [
  { icon: 'heart', tag: 'Heart', title: 'Know your blood pressure', text: 'Get it checked at least once a year after 30, even if you feel fine. High pressure often has no symptoms.' },
  { icon: 'drop', tag: 'Diabetes', title: 'Sugar checks are cheap', text: 'If diabetes runs in your family, a fasting sugar test once a year is a small step that catches problems early.' },
  { icon: 'sun', tag: 'Children', title: 'Keep the vaccine card safe', text: 'Bring the card to every paediatric visit. It saves repeat questions and makes sure no dose is missed.' },
  { icon: 'moon', tag: 'Wellbeing', title: 'Sleep is part of treatment', text: 'Seven to eight hours helps blood pressure, sugar and mood. Tell the doctor if you cannot sleep for weeks.' },
  { icon: 'pill', tag: 'Medicines', title: 'Finish what was prescribed', text: 'Do not stop antibiotics early or share your medicines. Ask the pharmacist if something is unclear.' },
];

export const PROMISES = [
  { icon: 'lock', title: 'Private by design', text: 'Patient records are only visible to staff who are logged in, and only the parts their role needs.' },
  { icon: 'shield', title: 'A name on every access', text: 'Opening or editing a record is logged with the staff member’s name and the time.' },
  { icon: 'users', title: 'No public sign-up', text: 'Accounts are created by an administrator. Nobody can register themselves into the system.' },
  { icon: 'heart', title: 'Care comes first', text: 'The software is there so staff spend less time on registers and more time with patients.' },
];

export const TRUST_FACTS = [
  { n: 8, suffix: '', label: 'connected modules' },
  { n: 4, suffix: '', label: 'staff roles with separate access' },
  { n: 100, suffix: '%', label: 'of record access logged' },
  { n: 24, suffix: '/7', label: 'access from any browser' },
];

export const GET_ITEMS = [
  { icon: 'clock', title: 'Guided trial', text: 'Try the system with your own workflow before you decide.' },
  { icon: 'users', title: 'Staff walkthrough', text: 'We show reception, nurses and doctors how their screens work.' },
  { icon: 'refresh', title: 'Data move-over', text: 'Tell us what you keep today and we will plan how to bring it in.' },
  { icon: 'headset', title: 'Someone to call', text: 'Phone and email support from the same team that built it.' },
];

export const FAQS = [
  { q: 'What is ChanduMedics?', a: 'It is a hospital and clinic management system. It covers patient records, appointments, billing, wards and beds, laboratory, pharmacy stock and reports in one web application.' },
  { q: 'Who can log in?', a: 'Only staff whose accounts were created by an administrator. There are four roles: admin, doctor, nurse and receptionist, and each one sees only what the job needs.' },
  { q: 'Is patient data safe?', a: 'Passwords are stored as one-way hashes, every request is checked with a signed token, access is limited by role, and every record view is logged. A real deployment also needs HTTPS, database access control and backups, and we help plan those.' },
  { q: 'Can it work for a small clinic?', a: 'Yes. A clinic can use only appointments, records and billing, and switch on the lab or pharmacy later.' },
  { q: 'Does it work on a phone?', a: 'The website and the staff portal both adapt to a phone or tablet screen, so reception and nurses can use whatever device they have.' },
  { q: 'What is still being built?', a: 'Telemedicine, multi-branch groups and ABDM integration are on the roadmap. They are marked "planned" on this page so nobody is misled.' },
];
