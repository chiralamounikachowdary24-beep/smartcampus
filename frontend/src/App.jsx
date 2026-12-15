import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/auth/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UnauthorizedPage from './pages/auth/UnauthorizedPage';
import NotFoundPage from './pages/auth/NotFoundPage';

const StudentOverview = lazy(() => import('./pages/student/StudentOverview'));
const StudentProfile = lazy(() => import('./pages/student/StudentProfile'));
const MyRegistrationsPage = lazy(() => import('./pages/student/MyRegistrationsPage'));
const FeedbackPage = lazy(() => import('./pages/student/FeedbackPage'));
const NotificationsPage = lazy(() => import('./pages/student/NotificationsPage'));

const FacultyOverview = lazy(() => import('./pages/faculty/FacultyOverview'));
const FacultyProfile = lazy(() => import('./pages/faculty/FacultyProfile'));
const StudentDirectoryPage = lazy(() => import('./pages/faculty/StudentDirectoryPage'));

const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const ManageStudentsPage = lazy(() => import('./pages/admin/ManageStudentsPage'));
const ManageFacultyPage = lazy(() => import('./pages/admin/ManageFacultyPage'));
const ManageDepartmentsPage = lazy(() => import('./pages/admin/ManageDepartmentsPage'));
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage'));
const ActivityLogsPage = lazy(() => import('./pages/admin/ActivityLogsPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

const EventsPage = lazy(() => import('./pages/shared/EventsPage'));
const AnnouncementsPage = lazy(() => import('./pages/shared/AnnouncementsPage'));
const ComplaintsPage = lazy(() => import('./pages/shared/ComplaintsPage'));
const DocumentsPage = lazy(() => import('./pages/shared/DocumentsPage'));

function PageFallback() {
  return (
    <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>
      Loading page...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Student Routes */}
              <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
                <Route path="/student" element={<DashboardLayout />}>
                  <Route index element={<StudentOverview />} />
                  <Route path="profile" element={<StudentProfile />} />
                  <Route path="events" element={<EventsPage />} />
                  <Route path="registrations" element={<MyRegistrationsPage />} />
                  <Route path="announcements" element={<AnnouncementsPage />} />
                  <Route path="complaints" element={<ComplaintsPage />} />
                  <Route path="feedback" element={<FeedbackPage />} />
                  <Route path="documents" element={<DocumentsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                </Route>
              </Route>

              {/* Faculty Routes */}
              <Route element={<ProtectedRoute allowedRoles={['FACULTY']} />}>
                <Route path="/faculty" element={<DashboardLayout />}>
                  <Route index element={<FacultyOverview />} />
                  <Route path="profile" element={<FacultyProfile />} />
                  <Route path="events" element={<EventsPage />} />
                  <Route path="students" element={<StudentDirectoryPage />} />
                  <Route path="complaints" element={<ComplaintsPage />} />
                  <Route path="announcements" element={<AnnouncementsPage />} />
                  <Route path="materials" element={<DocumentsPage />} />
                </Route>
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin" element={<DashboardLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="students" element={<ManageStudentsPage />} />
                  <Route path="faculty" element={<ManageFacultyPage />} />
                  <Route path="departments" element={<ManageDepartmentsPage />} />
                  <Route path="events" element={<EventsPage />} />
                  <Route path="announcements" element={<AnnouncementsPage />} />
                  <Route path="complaints" element={<ComplaintsPage />} />
                  <Route path="documents" element={<DocumentsPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="activity" element={<ActivityLogsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
