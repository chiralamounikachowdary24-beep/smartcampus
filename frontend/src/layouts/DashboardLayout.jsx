import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  Calendar,
  Megaphone,
  MessageSquareWarning,
  Star,
  FileText,
  Bell,
  Users,
  Building2,
  ClipboardList,
  BarChart3,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_BY_ROLE = {
  STUDENT: [
    { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/student/profile', label: 'My Profile', icon: User },
    { to: '/student/events', label: 'Campus Events', icon: Calendar },
    { to: '/student/registrations', label: 'My Registrations', icon: ClipboardList },
    { to: '/student/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/student/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/student/feedback', label: 'Feedback', icon: Star },
    { to: '/student/documents', label: 'Documents', icon: FileText },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
  ],
  FACULTY: [
    { to: '/faculty', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/faculty/profile', label: 'Faculty Profile', icon: User },
    { to: '/faculty/events', label: 'Manage Events', icon: Calendar },
    { to: '/faculty/students', label: 'Student Directory', icon: Users },
    { to: '/faculty/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/faculty/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/faculty/materials', label: 'Learning Materials', icon: FileText },
  ],
  ADMIN: [
    { to: '/admin', label: 'Overview & Analytics', icon: LayoutDashboard, end: true },
    { to: '/admin/students', label: 'Manage Students', icon: GraduationCap },
    { to: '/admin/faculty', label: 'Manage Faculty', icon: Users },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
    { to: '/admin/events', label: 'Events & Approvals', icon: Calendar },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/admin/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/admin/documents', label: 'Documents', icon: FileText },
    { to: '/admin/reports', label: 'Reports & CSV', icon: BarChart3 },
    { to: '/admin/activity', label: 'Activity Logs', icon: Activity },
    { to: '/admin/settings', label: 'System & Drivers', icon: Settings },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile Header */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '60px',
          background: 'rgba(7, 11, 24, 0.9)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'none',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1rem',
          zIndex: 40,
        }}
        className="mobile-topbar"
      >
        <span className="gradient-text" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
          CampusConnect
        </span>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        style={{
          width: '265px',
          flexShrink: 0,
          background: 'rgba(11, 16, 33, 0.92)',
          borderRight: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.25rem 1rem',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
        className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}
      >
        <div style={{ padding: '0.25rem 0.5rem 1.25rem', borderBottom: '1px solid var(--glass-border)' }}>
          <div className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            CampusConnect
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.15rem' }}>
            Smart Campus Management
          </div>
        </div>

        <div
          style={{
            margin: '1rem 0',
            padding: '0.75rem',
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            borderRadius: '12px',
          }}
        >
          <div
            style={{
              fontWeight: 600,
              fontSize: '0.9rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={user?.fullName}
          >
            {user?.fullName}
          </div>
          <div
            style={{
              fontSize: '0.76rem',
              color: 'var(--text-muted)',
              marginBottom: '0.35rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={user?.email}
          >
            {user?.email}
          </div>
          <span className="badge badge-purple">{user?.role}</span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 }}>
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.7rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  fontSize: '0.88rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#fff' : 'var(--text-muted)',
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(99,102,241,0.25))'
                    : 'transparent',
                  border: isActive
                    ? '1px solid rgba(139, 92, 246, 0.4)'
                    : '1px solid transparent',
                  transition: 'all 0.15s ease',
                })}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="btn btn-secondary"
          style={{ marginTop: '1rem', width: '100%', justifyContent: 'flex-start' }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem', maxWidth: '100%', overflowX: 'hidden' }}>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
