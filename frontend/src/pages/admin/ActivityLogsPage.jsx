import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function ActivityLogsPage() {
  const { addToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/activity-logs', { params: { limit: 60 } })
      .then((res) => setLogs(res.data.data || []))
      .catch((err) => addToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Activity Logs</h1>
          <p className="page-subtitle">Audit trail stored in MongoDB activityLogs collection</p>
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <SkeletonLoader rows={6} />
        ) : logs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No activity logs recorded yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Module</th>
                  <th>Action</th>
                  <th>User</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td><span className="badge badge-purple">{log.module}</span></td>
                    <td><span className="badge badge-blue">{log.action}</span></td>
                    <td>{log.userId?.fullName || 'System'}</td>
                    <td>
                      <Activity size={13} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: '#a78bfa' }} />
                      {log.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
