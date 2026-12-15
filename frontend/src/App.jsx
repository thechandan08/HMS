import { Routes, Route, Navigate } from 'react-router-dom';
import Layout, { ProtectedRoute } from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Billing from './pages/Billing';
import Wards from './pages/Wards';
import Lab from './pages/Lab';
import Pharmacy from './pages/Pharmacy';
import Enquiries from './pages/Enquiries';
import Staff from './pages/Staff';
import AuditLogs from './pages/AuditLogs';

export default function App() {
  return (
    <Routes>
      {/* public website */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* staff portal (login required) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="patients" element={<Patients />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="wards" element={<Wards />} />
          <Route path="lab" element={<Lab />} />
          <Route path="pharmacy" element={<Pharmacy />} />

          <Route element={<ProtectedRoute roles={['admin', 'receptionist']} />}>
            <Route path="billing" element={<Billing />} />
            <Route path="enquiries" element={<Enquiries />} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="staff" element={<Staff />} />
            <Route path="audit" element={<AuditLogs />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
