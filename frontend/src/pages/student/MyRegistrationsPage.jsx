import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function MyRegistrationsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRegs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events/my-registrations');
      setItems(res.data.data || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegs();
  }, []);

  const handleCancel = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}/register`);
      addToast('Registration cancelled', 'success');
      fetchRegs();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Event Registrations</h1>
          <p className="page-subtitle">Joined data from SQLite events, registrations & attendance tables</p>
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <SkeletonLoader rows={3} />
        ) : items.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>You have not registered for any events yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Participation</th>
                  <th>Attendance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.registration_id}>
                    <td style={{ fontWeight: 600 }}>{r.title}</td>
                    <td>{new Date(r.event_date).toLocaleDateString()}</td>
                    <td>{r.location}</td>
                    <td><span className="badge badge-purple">{r.participation_status}</span></td>
                    <td><span className="badge badge-blue">{r.attendance_status || 'pending'}</span></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleCancel(r.id)}>
                        <Trash2 size={14} /> Cancel
                      </button>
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
