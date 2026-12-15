import { useEffect, useState } from 'react';
import { Calendar, MapPin, Plus, CheckCircle, XCircle, Users } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function EventsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const canManage = user?.role === 'ADMIN' || user?.role === 'FACULTY';

  const [events, setEvents] = useState([]);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [pendingEventId, setPendingEventId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedRegistrations, setSelectedRegistrations] = useState(null);
  const [registrations, setRegistrations] = useState([]);

  const [form, setForm] = useState({
    title: '',
    description: '',
    event_type: 'workshop',
    event_date: '',
    location: '',
    registration_deadline: '',
  });

  const fetchEvents = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const requests = [api.get('/events')];
      if (user?.role === 'STUDENT') {
        requests.push(api.get('/events/my-registrations'));
      }
      const [evRes, regRes] = await Promise.all(requests);
      setEvents(evRes.data.data || []);
      if (regRes) {
        const activeIds = (regRes.data.data || [])
          .filter((r) => r.participation_status !== 'cancelled')
          .map((r) => r.id);
        setRegisteredEventIds(new Set(activeIds));
      }
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', form);
      addToast('Event created successfully', 'success');
      setShowCreate(false);
      setForm({ title: '', description: '', event_type: 'workshop', event_date: '', location: '', registration_deadline: '' });
      fetchEvents();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleRegister = async (eventId) => {
    if (pendingEventId) return;
    setPendingEventId(eventId);
    try {
      await api.post(`/events/${eventId}/register`);
      setRegisteredEventIds((prev) => new Set([...prev, eventId]));
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? { ...ev, registration_count: Number(ev.registration_count || 0) + 1 }
            : ev
        )
      );
      addToast('Registered for event!', 'success');
      fetchEvents({ silent: true });
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setPendingEventId(null);
    }
  };

  const handleCancelRegistration = async (eventId) => {
    if (pendingEventId) return;
    setPendingEventId(eventId);
    try {
      await api.delete(`/events/${eventId}/register`);
      setRegisteredEventIds((prev) => {
        const next = new Set(prev);
        next.delete(eventId);
        return next;
      });
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? { ...ev, registration_count: Math.max(Number(ev.registration_count || 1) - 1, 0) }
            : ev
        )
      );
      addToast('Registration cancelled', 'success');
      fetchEvents({ silent: true });
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setPendingEventId(null);
    }
  };

  const handleApproval = async (eventId, status) => {
    try {
      await api.put(`/events/${eventId}`, { status });
      addToast(`Event marked as ${status}`, 'success');
      fetchEvents();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const viewRegistrations = async (event) => {
    try {
      const res = await api.get(`/events/${event.id}/registrations`);
      setSelectedRegistrations(event);
      setRegistrations(res.data.data || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const markAttendance = async (registrationId, attendanceStatus) => {
    try {
      await api.patch(`/events/registrations/${registrationId}/attendance`, { attendanceStatus });
      addToast(`Marked ${attendanceStatus}`, 'success');
      viewRegistrations(selectedRegistrations);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Events</h1>
          <p className="page-subtitle">SQLite-backed events, registrations & transactional attendance</p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
            <Plus size={16} /> Create Event
          </button>
        )}
      </div>

      {showCreate && canManage && (
        <form onSubmit={handleCreate} className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Create New Event</h3>
          <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
            alignItems: 'stretch',
          }}
        >
            <div className="form-group">
              <label className="form-label">Event Title</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })}>
                <option value="workshop">Workshop</option>
                <option value="technical">Technical</option>
                <option value="seminar">Seminar</option>
                <option value="academic">Academic</option>
                <option value="cultural">Cultural</option>
                <option value="sports">Sports</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="grid-cards">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Event Date</label>
              <input type="datetime-local" className="form-input" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Registration Deadline</label>
              <input type="datetime-local" className="form-input" value={form.registration_deadline} onChange={(e) => setForm({ ...form, registration_deadline: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save Event</button>
        </form>
      )}

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
            alignItems: 'stretch',
          }}
        >
          {events.map((ev) => (
            <div key={ev.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="badge badge-purple">{ev.event_type}</span>
                  <span className={`badge ${ev.status === 'approved' ? 'badge-green' : ev.status === 'pending' ? 'badge-yellow' : 'badge-red'}`}>
                    {ev.status}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.12rem', marginBottom: '0.45rem' }}>{ev.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '0.85rem' }}>{ev.description}</p>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '1rem' }}>
                  <span><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} /> {new Date(ev.event_date).toLocaleString()}</span>
                  <span><MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} /> {ev.location}</span>
                  <span><Users size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} /> {ev.registration_count || 0} registered</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {user?.role === 'STUDENT' &&
                  (registeredEventIds.has(ev.id) ? (
                    <>
                      <button
                        className="btn btn-sm"
                        disabled
                        style={{
                          background: 'rgba(16, 185, 129, 0.2)',
                          color: '#6ee7b7',
                          borderColor: 'rgba(16, 185, 129, 0.4)',
                          opacity: 1,
                          cursor: 'default',
                        }}
                      >
                        <CheckCircle size={14} /> Registered
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={pendingEventId === ev.id}
                        onClick={() => handleCancelRegistration(ev.id)}
                      >
                        {pendingEventId === ev.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={pendingEventId === ev.id}
                      onClick={() => handleRegister(ev.id)}
                    >
                      {pendingEventId === ev.id ? 'Registering...' : 'Register Now'}
                    </button>
                  ))}
                {canManage && (
                  <button className="btn btn-secondary btn-sm" onClick={() => viewRegistrations(ev)}>
                    <Users size={14} /> Registrations
                  </button>
                )}
                {user?.role === 'ADMIN' && ev.status === 'pending' && (
                  <>
                    <button className="btn btn-primary btn-sm" onClick={() => handleApproval(ev.id, 'approved')}>
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleApproval(ev.id, 'rejected')}>
                      <XCircle size={14} /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedRegistrations && (
        <div className="modal-backdrop">
          <div className="glass-card modal-panel" style={{ maxWidth: '680px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Registrations – {selectedRegistrations.title}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedRegistrations(null)}>Close</button>
            </div>
            {registrations.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No students registered yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Dept</th>
                      <th>Attendance</th>
                      <th>Mark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((r) => (
                      <tr key={r.registration_id}>
                        <td>{r.student_id}</td>
                        <td>{r.full_name}</td>
                        <td>{r.department_code || '-'}</td>
                        <td><span className="badge badge-blue">{r.attendance_status || 'pending'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <button className="btn btn-primary btn-sm" onClick={() => markAttendance(r.registration_id, 'present')}>Present</button>
                            <button className="btn btn-danger btn-sm" onClick={() => markAttendance(r.registration_id, 'absent')}>Absent</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
