import { useEffect, useState } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function ReportsPage() {
  const { addToast } = useToast();
  const [studentReport, setStudentReport] = useState(null);
  const [eventReport, setEventReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/reports/students'), api.get('/reports/events')])
      .then(([sRes, eRes]) => {
        setStudentReport(sRes.data.data);
        setEventReport(eRes.data.data);
      })
      .catch((err) => addToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  const downloadCsv = async (endpoint, filename) => {
    try {
      const res = await api.get(endpoint, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      addToast(`Exported ${filename} via Node.js Transform Stream!`, 'success');
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  if (loading) return <SkeletonLoader rows={5} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Streaming CSV Export</h1>
          <p className="page-subtitle">Module 7: Readable → CsvTransformStream → HTTP Response Writable Stream</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => downloadCsv('/reports/export/students', 'students-report.csv')}>
            <Download size={16} /> Export Students CSV
          </button>
          <button className="btn btn-secondary" onClick={() => downloadCsv('/reports/export/registrations', 'event-registrations-report.csv')}>
            <Download size={16} /> Export Registrations CSV
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={18} color="#a78bfa" /> Event Participation Summary ({eventReport?.totalEvents || 0} Events)
        </h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Type</th>
                <th>Status</th>
                <th>Registrations</th>
                <th>Attended</th>
              </tr>
            </thead>
            <tbody>
              {(eventReport?.events || []).map((ev) => (
                <tr key={ev.id}>
                  <td><strong>{ev.title}</strong></td>
                  <td><span className="badge badge-purple">{ev.event_type}</span></td>
                  <td><span className="badge badge-green">{ev.status}</span></td>
                  <td>{ev.total_registrations}</td>
                  <td>{ev.total_attended}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: '1rem' }}>Student Summary ({studentReport?.totalStudents || 0} Students)</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {(studentReport?.byDepartment || []).map((d) => (
            <div key={d.department} style={{ padding: '0.75rem 1.25rem', background: 'rgba(8,13,28,0.55)', borderRadius: '10px' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.department}</div>
              <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{d.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
