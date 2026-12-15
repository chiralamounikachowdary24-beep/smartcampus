import { useEffect, useState } from 'react';
import { MessageSquareWarning, Plus, Send, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';
import ConfirmModal from '../../components/ConfirmModal';

export default function ComplaintsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isStudent = user?.role === 'STUDENT';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', category: 'other', priority: 'medium' });
  const [replyText, setReplyText] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.get('/complaints', {
        params: { status: statusFilter, priority: priorityFilter, limit: 25 },
      });
      setComplaints(res.data.data.items);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, priorityFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/complaints', form);
      addToast('Complaint submitted successfully', 'success');
      setShowForm(false);
      setForm({ subject: '', description: '', category: 'other', priority: 'medium' });
      fetchComplaints();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/complaints/${id}/status`, { status });
      addToast(`Status updated to ${status}`, 'success');
      fetchComplaints();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleReply = async (id) => {
    const message = replyText[id];
    if (!message || !message.trim()) return;
    try {
      await api.post(`/complaints/${id}/responses`, { message });
      addToast('Response posted', 'success');
      setReplyText((prev) => ({ ...prev, [id]: '' }));
      fetchComplaints();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/complaints/${deleteTarget}`);
      setComplaints((prev) => prev.filter((item) => item._id !== deleteTarget));
      addToast('Complaint deleted', 'success');
      setDeleteTarget(null);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Complaints</h1>
          <p className="page-subtitle">
            {isStudent ? 'Submit and track your support tickets' : 'Review, update status, and respond to student complaints'}
          </p>
        </div>
        {isStudent && (
          <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
            <Plus size={16} /> Submit Complaint
          </button>
        )}
      </div>

      {showForm && isStudent && (
        <form onSubmit={handleSubmit} className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>New Complaint</h3>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="academic">Academic</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="hostel">Hostel</option>
                <option value="transport">Transport</option>
                <option value="it_support">IT Support</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Submit Ticket</button>
        </form>
      )}

      <div className="glass-card" style={{ marginBottom: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <select className="form-select" style={{ width: '170px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select className="form-select" style={{ width: '170px' }} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {loading ? (
        <SkeletonLoader rows={3} />
      ) : complaints.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No complaints found.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {complaints.map((c) => (
            <div key={c._id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.65rem' }}>
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.08rem' }}>
                    <MessageSquareWarning size={17} color="#a78bfa" /> {c.subject}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                    Submitted by {c.studentId?.fullName || 'Student'} • {new Date(c.createdAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="badge badge-purple">{c.category}</span>
                  <span className={`badge ${c.priority === 'urgent' || c.priority === 'high' ? 'badge-red' : 'badge-yellow'}`}>{c.priority}</span>
                  <span className={`badge ${c.status === 'resolved' ? 'badge-green' : c.status === 'rejected' ? 'badge-red' : 'badge-blue'}`}>{c.status}</span>
                  {(user?.role === 'ADMIN' ||
                    (isStudent && (c.studentId?._id === user?._id || c.studentId === user?._id))) && (
                    <button
                      className="btn btn-danger btn-sm"
                      title="Delete complaint"
                      onClick={() => setDeleteTarget(c._id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1rem' }}>{c.description}</p>

              {!isStudent && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Update Status:</span>
                  {['pending', 'in_progress', 'resolved', 'rejected'].map((st) => (
                    <button
                      key={st}
                      className={`btn btn-sm ${c.status === st ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleStatusChange(c._id, st)}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              )}

              {c.responses?.length > 0 && (
                <div style={{ background: 'rgba(8,13,28,0.6)', borderRadius: '10px', padding: '0.75rem', marginBottom: '0.85rem' }}>
                  {c.responses.map((r, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem', marginBottom: idx < c.responses.length - 1 ? '0.5rem' : 0 }}>
                      <strong style={{ color: '#c4b5fd' }}>{r.responderId?.fullName || r.responderRole}:</strong>{' '}
                      <span style={{ color: 'var(--text-main)' }}>{r.message}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  className="form-input"
                  placeholder="Write a response..."
                  value={replyText[c._id] || ''}
                  onChange={(e) => setReplyText((prev) => ({ ...prev, [c._id]: e.target.value }))}
                />
                <button className="btn btn-secondary" onClick={() => handleReply(c._id)}>
                  <Send size={15} /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Complaint"
        message="Are you sure you want to permanently delete this complaint?"
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
