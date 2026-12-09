import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import HomePage from './pages/HomePage';
import MembersDirectoryPage from './pages/MembersDirectoryPage';
import EventDetailPage from './pages/EventDetailPage';
import WinterInternshipPage from './pages/WinterInternshipPage';
import CustomCursor from './components/common/CustomCursor';
import ScrollProgress from './components/common/ScrollProgress';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminEvents from './pages/admin/AdminEvents';
import AdminMembers from './pages/admin/AdminMembers';
import AdminDomains from './pages/admin/AdminDomains';
import AdminProjects from './pages/admin/AdminProjects';
import AdminCalendar from './pages/admin/AdminCalendar';
import AdminMedia from './pages/admin/AdminMedia';
import AdminContacts from './pages/admin/AdminContacts';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ScrollProgress />
          <CustomCursor />
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<HomePage />} />
            <Route path="/members" element={<MembersDirectoryPage />} />
            <Route path="/events/:idOrSlug" element={<EventDetailPage />} />
            <Route path="/winter-internship" element={<WinterInternshipPage />} />

            {/* Secure Admin Portal */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminOverview />} />
              <Route path="announcements" element={<AdminAnnouncements />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="members" element={<AdminMembers />} />
              <Route path="domains" element={<AdminDomains />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="calendar" element={<AdminCalendar />} />
              <Route path="media" element={<AdminMedia />} />
              <Route path="contacts" element={<AdminContacts />} />
              <Route path="website-settings" element={<AdminSettings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
