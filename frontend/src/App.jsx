import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineBanner from './components/OfflineBanner';
import { useDocumentTitle } from './hooks/useDocumentTitle';

// Public pages
import LandingPage from './pages/public/LandingPage';
import EventsPage from './pages/public/EventsPage';
import EventDetailsPage from './pages/public/EventDetailsPage';
import AnnouncementsPage from './pages/public/AnnouncementsPage';
import NotFoundPage from './pages/NotFoundPage';

// Student pages
import StudentRegisterPage from './pages/student/StudentRegisterPage';
import StudentLoginPage from './pages/student/StudentLoginPage';
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageEventsPage from './pages/admin/ManageEventsPage';
import EventFormPage from './pages/admin/EventFormPage';
import ManageAnnouncementsPage from './pages/admin/ManageAnnouncementsPage';
import EventRegistrationsPage from './pages/admin/EventRegistrationsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import ManageStudentsPage from './pages/admin/ManageStudentsPage';

const ROUTE_TITLES = [
  [/^\/$/, ''],
  [/^\/events$/, 'Events'],
  [/^\/events\/[^/]+$/, 'Event Details'],
  [/^\/announcements$/, 'Announcements'],
  [/^\/register$/, 'Student Registration'],
  [/^\/login$/, 'Student Login'],
  [/^\/admin\/login$/, 'Admin Login'],
  [/^\/student\/dashboard$/, 'Student Dashboard'],
  [/^\/student\/registrations$/, 'My Registrations'],
  [/^\/student\/profile$/, 'My Profile'],
  [/^\/admin\/dashboard$/, 'Admin Dashboard'],
  [/^\/admin\/events$/, 'Manage Events'],
  [/^\/admin\/events\/new$/, 'Create Event'],
  [/^\/admin\/events\/[^/]+\/edit$/, 'Edit Event'],
  [/^\/admin\/events\/[^/]+\/registrations$/, 'Event Registrations'],
  [/^\/admin\/announcements$/, 'Manage Announcements'],
  [/^\/admin\/students$/, 'Registered Students'],
  [/^\/admin\/profile$/, 'Admin Profile'],
];

function ScrollToTop() {
  const { pathname } = useLocation();
  const matched = ROUTE_TITLES.find(([re]) => re.test(pathname));
  useDocumentTitle(matched ? matched[1] : 'Page Not Found');
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
        <ScrollToTop />
        <OfflineBanner />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3800,
            style: {
              borderRadius: '12px',
              background: '#0F172A',
              color: '#F8FAFC',
              fontSize: '14px',
              fontWeight: 500,
            },
            success: {
              iconTheme: { primary: '#14B8A6', secondary: '#0F172A' },
            },
            error: {
              iconTheme: { primary: '#FB7185', secondary: '#0F172A' },
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />

          {/* Auth Routes */}
          <Route path="/register" element={<StudentRegisterPage />} />
          <Route path="/login" element={<StudentLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute role="student">
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/registrations"
            element={
              <ProtectedRoute role="student">
                <MyRegistrationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute role="student">
                <StudentProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events"
            element={
              <ProtectedRoute role="admin">
                <ManageEventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events/new"
            element={
              <ProtectedRoute role="admin">
                <EventFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events/:id/edit"
            element={
              <ProtectedRoute role="admin">
                <EventFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events/:id/registrations"
            element={
              <ProtectedRoute role="admin">
                <EventRegistrationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute role="admin">
                <ManageAnnouncementsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute role="admin">
                <ManageStudentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <ProtectedRoute role="admin">
                <AdminProfilePage />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
