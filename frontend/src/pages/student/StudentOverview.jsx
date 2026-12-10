import { useEffect, useState } from 'react';
import { Calendar, Megaphone, MessageSquareWarning, Bell } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function StudentOverview() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/events/my-registrations'),
      api.get('/announcements', { params: { limit: 3 } }),
      api.get('/complaints', { params: { limit: 5 } }),
      api.get('/notifications'),
    ])
      .then(([regs, ann, comp, notif]) => {
        setStats({
          registrations: regs.data.data?.length || 0,
          announcements: ann.data.data?.items || [],
          complaintsCount: comp.data.data?.pagination?.total || 0,
          unreadNotifications: notif.data.data?.unreadCount || 0,
        });
      })
      .catch(() => setStats({ registrations: 0, announcements: [], complaintsCount: 0, unreadNotifications: 0 }));
  }, []);

  if (!stats) return <SkeletonLoader rows={5} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName}</h1>
          <p className="page-subtitle">
            {profile?.student_id ? `${profile.student_id} • ${profile.department_name || 'General'} • Year ${profile.year}` : 'Student Dashboard'}
          </p>
        </div>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="glass-card">
          <Calendar color="#a78bfa" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.registrations}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Registered Events</div>
        </div>
        <div className="glass-card">
          <MessageSquareWarning color="#f59e0b" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.complaintsCount}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>My Complaints</div>
        </div>
        <div className="glass-card">
          <Bell color="#38bdf8" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.unreadNotifications}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Unread Notifications</div>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Megaphone size={18} color="#a78bfa" /> Recent Announcements
        </h3>
        {stats.announcements.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No recent announcements.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats.announcements.map((a) => (
              <div key={a._id} style={{ padding: '0.85rem', background: 'rgba(8,13,28,0.55)', borderRadius: '10px' }}>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{a.content}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
