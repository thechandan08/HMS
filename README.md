# ChanduMedics Hospital Management System (MERN)

Complete MERN project: **MongoDB + Express + React + Node.js**, with a secure login page and the kind of authentication controls used in real hospital software.

## Features

| Module | What it does |
|---|---|
| Public website | Full marketing site at `/`: top contact bar, click-open Products menu, auto popup offer, hospital/clinic module structure, problems we solve, health corner, feature tabs, trust section, live doctor list, demo request form, FAQ, footer |
| Demo requests | The website form saves to the database. Admin and reception read them under **Enquiries** in the portal |
| Wards & Beds | Add wards, admit and discharge patients, live free-bed count, no double admission |
| Laboratory | Order tests, mark sample collected, save results, filter by status (LAB-000001) |
| Pharmacy & stock | Medicines with price, stock +/- (never below zero), low-stock and expiry flags |
| Login | Email + password, returns a JWT token, show/hide password |
| Dashboard | Patient / doctor / appointment counts, 7-day chart, today's schedule, revenue (admin and reception only) |
| Patients | Register, search, filter, edit, delete (admin), allergy warnings, auto patient IDs (PT-000001) |
| Doctors | Departments, specialization, fees, available days, active/inactive |
| Appointments | Booking with double-booking prevention, complete/cancel, filters |
| Billing | Invoices with line items (total calculated on the server), collect payment, cancel |
| Staff accounts | Admin creates accounts, changes roles, disables accounts, resets passwords |
| Audit logs | Every login, failed login, patient view/edit, user change is recorded |

## How login works (JWT only)

1. The user sends email and password to `POST /api/auth/login`.
2. The server checks the password against its bcrypt hash. If it matches, it returns a **JWT** (signed with `JWT_SECRET`, valid for `JWT_EXPIRES_IN`, one day by default).
3. The frontend saves the token and sends it on every request as `Authorization: Bearer <token>`.
4. The server verifies the token on each request (`middleware/auth.js`), loads the user, and checks the role for that route.
5. When the token expires, the next request returns 401 and the user is sent back to the login page.

Other things that stay in place: passwords are stored as bcrypt hashes, there is no public sign-up (admin creates accounts), roles are checked on the server, disabling an account or changing a role takes effect on the next request, and logins and record changes go into the audit log.

Removed on request: 2FA, account lockout, refresh tokens, forced password change and idle auto-logout.

### Who can do what

| | Admin | Doctor | Nurse | Receptionist |
|---|:-:|:-:|:-:|:-:|
| View patients, doctors, appointments | ✅ | ✅ | ✅ | ✅ |
| Register patients | ✅ | | ✅ | ✅ |
| Edit patients | ✅ all fields | clinical fields only | ✅ | ✅ |
| Delete patients | ✅ | | | |
| Manage doctors | ✅ | | | |
| Book appointments | ✅ | | | ✅ |
| Complete / cancel appointments | ✅ | ✅ | | ✅ |
| Billing | ✅ | | | ✅ |
| Staff accounts, audit logs | ✅ | | | |

## How to run (Windows)

You need **Node.js** and a running **MongoDB** (the local one you already have in Compass at `localhost:27017` is fine).

### 1. Backend

```powershell
cd hospital-management-system\backend
npm install
copy .env.example .env
```

Open `.env` and replace `JWT_SECRET` with a long random string. Generate it with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Create the first admin (and optionally demo data: staff, doctors, patients, medicines, wards), then start the server:

```powershell
npm run seed:demo
npm run dev
```

You should see `Server running on port 5000` and `MongoDB connected`.

### 2. Frontend (open a second terminal)

```powershell
cd hospital-management-system\frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The public website is at `/`, the staff login at `/login`, and the portal at `/dashboard` after signing in.

### 3. Log in

| Account | Email | Password |
|---|---|---|
| Admin | `admin@hospital.com` | `Admin@12345!` |
| Doctor | `doctor@hospital.com` | `Demo@Staff2026!` |
| Nurse | `nurse@hospital.com` | `Demo@Staff2026!` |
| Receptionist | `reception@hospital.com` | `Demo@Staff2026!` |

The demo accounts exist only if you ran `npm run seed:demo`. **Delete or disable them before using the system for anything real.**

**Forgot the admin password, or the old admin in your database has a different one?** From the `backend` folder run `npm run reset-admin`. It sets `admin@hospital.com` back to `Admin@12345!`.

Then try: Staff Accounts → create a user → log out → log in as that user.

## Editing the public website

- Phone, email, address and the popup offer line: `frontend/src/siteConfig.js`. **The address is a sample. Replace it with the real one.** If you do not run the "30-day free trial" offer, clear `offer` there.
- All headings, menu items, feature tabs, FAQs, health tips and trust points: `frontend/src/site/data.js`.
- Page layout: `frontend/src/pages/Landing.jsx`. Popup, header and menu: `frontend/src/site/Parts.jsx`. Sample screens in the feature tabs: `frontend/src/site/Mocks.jsx`.
- Colours and animation: `frontend/src/landing.css` (palette is at the top of the file).
- Doctors on the site come from the doctors you add in the portal (`GET /api/public/doctors`, active doctors only, no phone, email or fees).
- Features not built yet (telemedicine, multi-location, ABDM integration) are marked **Planned** on the site. Remove the label only when they exist.
- The numbers in the strip and the screens in the feature tabs are illustrative, not customer data. There are no invented testimonials or ratings, on purpose.

## Project structure

```
hospital-management-system/
  backend/
    config/       env checks, database connection
    models/       User, Patient, Doctor, Appointment, Invoice, AuditLog, Counter
    middleware/   auth (JWT + roles), sanitize, error handler
    routes/       auth, users, patients, doctors, appointments, invoices, dashboard, audit
    utils/        password policy, audit helper
    app.js        Express app (security middleware + routes)
    server.js     starts the server
    seed.js       creates the first admin / demo data
  frontend/
    src/
      api.js            axios client + JWT header
      context/          AuthContext (login, saved token)
      components/       Layout, route guard, modal, toasts, icons
      pages/            Login, Dashboard, Patients, Doctors, Appointments, Billing, Staff, AuditLogs
      styles.css
```

## API overview

All routes are under `/api`. Everything except `/public/*` and `/auth/login` needs `Authorization: Bearer <accessToken>`.

- `POST /auth/login` returns `{ token, user }`
- `GET /auth/me`
- `GET|POST /users`, `PUT /users/:id`, `POST /users/:id/reset-password` (admin)
- `GET|POST /patients`, `GET|PUT|DELETE /patients/:id`
- `GET|POST /doctors`, `PUT|DELETE /doctors/:id`
- `GET|POST /appointments`, `PATCH /appointments/:id/status`, `DELETE /appointments/:id`
- `GET|POST /invoices`, `PATCH /invoices/:id/pay|cancel`
- `GET|POST /pharmacy`, `PUT|DELETE /pharmacy/:id`, `PATCH /pharmacy/:id/stock` (admin, nurse manage)
- `GET|POST /lab`, `PATCH /lab/:id` (status or result)
- `GET|POST /wards`, `GET /wards/admissions`, `POST /wards/admit`, `POST /wards/admissions/:id/discharge`
- `GET /enquiries`, `PATCH /enquiries/:id` (admin, reception)
- `GET /dashboard`, `GET /audit` (admin)
- `GET /public/doctors`, `POST /public/enquiry` (no login, used by the website; rate limited, honeypot field against bots)

## Before using this in a real hospital

This project implements the core authentication and access-control patterns, but a real deployment also needs things that code alone cannot give you:

- Run everything over **HTTPS** and set `NODE_ENV=production`.
- Use **long random secrets** and keep `.env` out of Git (already in `.gitignore`).
- Turn on **MongoDB authentication**, network restrictions, encryption at rest and regular **backups**.
- Consider adding 2FA, account lockout and refresh tokens back for a real deployment, and review audit logs regularly.
- Check the rules that apply to you (for example DPDP Act in India, HIPAA in the US) with a compliance expert, and have the system security-tested before it handles real patient data.

## Ideas for next steps

Prescriptions and medical history, lab reports, ward and bed management, PDF invoices, email/SMS reminders, linking doctor logins to doctor profiles, automated tests.

## Deploying to Vercel (backend and frontend as two projects)

1. **Database:** create a free cluster on MongoDB Atlas. Under Network Access allow `0.0.0.0/0` (Vercel's addresses change). Copy the `mongodb+srv://...` connection string and put `/hospital_hms` before the `?`.
2. **Backend project:** import the repo on Vercel with **Root Directory = `backend`**. Add these Environment Variables, then redeploy:
   `MONGO_URI`, `JWT_SECRET` (long random text), `JWT_EXPIRES_IN=1d`, `NODE_ENV=production`, `CLIENT_URL` (the frontend address, several can be separated by commas).
3. Check `https://your-backend.vercel.app/api/health`. It must show `{"status":"ok"}`. Then check `/api/public/doctors`. If it says the database cannot be reached, fix `MONGO_URI` or the Atlas network list.
4. **First admin:** on your own computer set `MONGO_URI` in `backend/.env` to the Atlas string and run `node reset-admin.js` once, then put the local value back.
5. **Frontend project:** import the same repo with **Root Directory = `frontend`**, Framework = Vite. Add `VITE_API_URL=https://your-backend.vercel.app` and deploy.
