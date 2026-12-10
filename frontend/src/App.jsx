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

import StudentOverview from './pages/student/StudentOverview';
import StudentProfile from './pages/student/StudentProfile';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import FeedbackPage from './pages/student/FeedbackPage';
import NotificationsPage from './pages/student/NotificationsPage';

import FacultyOverview from './pages/faculty/FacultyOverview';
import FacultyProfile from './pages/faculty/FacultyProfile';
import StudentDirectoryPage from './pages/faculty/StudentDirectoryPage';

import AdminOverview from './pages/admin/AdminOverview';
import ManageStudentsPage from './pages/admin/ManageStudentsPage';
import ManageFacultyPage from './pages/admin/ManageFacultyPage';
import ManageDepartmentsPage from './pages/admin/ManageDepartmentsPage';
import ReportsPage from './pages/admin/ReportsPage';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

import EventsPage from './pages/shared/EventsPage';
import AnnouncementsPage from './pages/shared/AnnouncementsPage';
import ComplaintsPage from './pages/shared/ComplaintsPage';
import DocumentsPage from './pages/shared/DocumentsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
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
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
