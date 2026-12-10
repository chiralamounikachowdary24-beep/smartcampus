import { useEffect, useState } from 'react';
import { Users, GraduationCap, Calendar, Megaphone, Star } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

const COLORS = ['#8b5cf6', '#38bdf8', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminOverview() {
  const { addToast } = useToast();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api
      .get('/reports/analytics')
      .then((res) => setAnalytics(res.data.data))
      .catch((err) => addToast(extractErrorMessage(err), 'error'));
  }, []);

  if (!analytics) return <SkeletonLoader rows={5} />;

  const { totals, studentsByDepartment, complaintsByStatus } = analytics;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Overview & Analytics</h1>
          <p className="page-subtitle">Real-time metrics aggregated across SQLite and MongoDB Atlas</p>
        </div>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="glass-card">
          <GraduationCap color="#a78bfa" size={22} />
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{totals.students}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Students</div>
        </div>
        <div className="glass-card">
          <Users color="#38bdf8" size={22} />
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{totals.users}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total User Accounts</div>
        </div>
        <div className="glass-card">
          <Calendar color="#10b981" size={22} />
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{totals.events}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Events ({totals.registrations} regs)</div>
        </div>
        <div className="glass-card">
          <Megaphone color="#f59e0b" size={22} />
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{totals.announcements}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Announcements</div>
        </div>
        <div className="glass-card">
          <Star color="#fbbf24" size={22} />
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{totals.averageFeedbackRating}/5</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Avg Rating ({totals.feedbackCount})</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-card" style={{ height: '340px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Students by Department (SQLite)</h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={studentsByDepartment}>
              <XAxis dataKey="department" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#0d1326', border: '1px solid rgba(148,163,184,0.2)' }} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ height: '340px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Complaints by Status (MongoDB)</h3>
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={complaintsByStatus}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {complaintsByStatus.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#0d1326', border: '1px solid rgba(148,163,184,0.2)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
