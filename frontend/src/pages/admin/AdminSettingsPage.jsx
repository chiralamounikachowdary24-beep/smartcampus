import { useEffect, useState } from 'react';
import { Server, Database, Waves, ShieldCheck } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminSettingsPage() {
  const { addToast } = useToast();
  const [health, setHealth] = useState(null);
  const [nativeDemo, setNativeDemo] = useState(null);
  const [streamDemo, setStreamDemo] = useState(null);
  const [users, setUsers] = useState([]);

  const loadSystem = async () => {
    try {
      const [hRes, uRes] = await Promise.all([api.get('/health'), api.get('/admin/users')]);
      setHealth(hRes.data.data);
      setUsers(uRes.data.data || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadSystem();
  }, []);

  const runNativeMongoDemo = async () => {
    try {
      const res = await api.get('/health/native-mongo');
      setNativeDemo(res.data.data);
      addToast('Native MongoDB Driver demo executed!', 'success');
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const runStreamDemo = async () => {
    try {
      const res = await api.get('/reports/stream-demo');
      setStreamDemo(res.data.data);
      addToast('All 4 Node.js stream types executed!', 'success');
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const toggleUserActive = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
      addToast(`Updated ${u.email} status`, 'success');
      loadSystem();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Diagnostics & User Access</h1>
          <p className="page-subtitle">Live verification of SQLite, Mongoose, Native MongoDB Driver, and Streams</p>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <Server size={18} color="#10b981" /> Database Health
          </h3>
          {health && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
              <div>SQLite Status: <span className="badge badge-green">{health.databases.sqlite}</span></div>
              <div>MongoDB Status: <span className="badge badge-green">{health.databases.mongodb}</span></div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={runNativeMongoDemo}>
              <Database size={14} /> Run Native MongoDB Driver Demo
            </button>
            <button className="btn btn-secondary btn-sm" onClick={runStreamDemo}>
              <Waves size={14} /> Run 4-Stream Pipeline Demo
            </button>
          </div>
        </div>

        <div className="glass-card">
          <h3 style={{ marginBottom: '0.75rem' }}>Diagnostic Output</h3>
          <pre style={{ fontSize: '0.78rem', color: '#c4b5fd', overflowX: 'auto', maxHeight: '160px' }}>
            {JSON.stringify(nativeDemo || streamDemo || { info: 'Click a diagnostic button to inspect live output.' }, null, 2)}
          </pre>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <ShieldCheck size={18} color="#a78bfa" /> User Account Access Control
        </h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Toggle</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td><span className="badge badge-purple">{u.role}</span></td>
                  <td><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => toggleUserActive(u)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
