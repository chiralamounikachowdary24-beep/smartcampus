import { useEffect, useState } from 'react';
import { Calendar, Users, MessageSquareWarning, FileText } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function FacultyOverview() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/events'),
      api.get('/students'),
      api.get('/complaints'),
      api.get('/documents'),
    ])
      .then(([ev, st, comp, doc]) => {
        setStats({
          events: ev.data.data?.length || 0,
          students: st.data.data?.length || 0,
          complaints: comp.data.data?.pagination?.total || 0,
          documents: doc.data.data?.pagination?.total || 0,
        });
      })
      .catch(() => setStats({ events: 0, students: 0, complaints: 0, documents: 0 }));
  }, []);

  if (!stats) return <SkeletonLoader rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Faculty Dashboard</h1>
          <p className="page-subtitle">
            {user?.fullName} • {profile?.designation || 'Faculty'} • {profile?.department_name || 'Department'}
          </p>
        </div>
      </div>

      <div className="grid-cards">
        <div className="glass-card">
          <Calendar color="#a78bfa" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.events}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Campus Events</div>
        </div>
        <div className="glass-card">
          <Users color="#38bdf8" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.students}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Enrolled Students</div>
        </div>
        <div className="glass-card">
          <MessageSquareWarning color="#f59e0b" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.complaints}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Open Complaints</div>
        </div>
        <div className="glass-card">
          <FileText color="#10b981" size={22} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{stats.documents}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Learning Materials</div>
        </div>
      </div>
    </div>
  );
}
