import { useEffect, useState } from 'react';
import { Megaphone, Plus, Search, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';
import ConfirmModal from '../../components/ConfirmModal';

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const canCreate = user?.role === 'ADMIN' || user?.role === 'FACULTY';

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('publishedAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'general',
    targetAudience: 'ALL',
    priority: 'medium',
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements', {
        params: { search, category, priority, sortBy, order, page, limit: 6 },
      });
      setItems(res.data.data.items);
      setPagination(res.data.data.pagination);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [category, priority, sortBy, order, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAnnouncements();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', form);
      addToast('Announcement published!', 'success');
      setShowCreate(false);
      setForm({ title: '', content: '', category: 'general', targetAudience: 'ALL', priority: 'medium' });
      fetchAnnouncements();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/announcements/${deleteTarget}`);
      addToast('Announcement deleted', 'success');
      setDeleteTarget(null);
      fetchAnnouncements();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Announcements</h1>
          <p className="page-subtitle">MongoDB-backed notices with search, filtering, sorting & pagination</p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
            <Plus size={16} /> New Announcement
          </button>
        )}
      </div>

      {showCreate && canCreate && (
        <form onSubmit={handleCreate} className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Publish Announcement</h3>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Content</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>
          <div className="grid-cards">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="general">General</option>
                <option value="academic">Academic</option>
                <option value="exam">Exam</option>
                <option value="event">Event</option>
                <option value="placement">Placement</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Audience</label>
              <select className="form-select" value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}>
                <option value="ALL">All</option>
                <option value="STUDENT">Students</option>
                <option value="FACULTY">Faculty</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Publish</button>
        </form>
      )}

      {/* Filter Bar */}
      <form onSubmit={handleSearch} className="glass-card" style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <input
          className="form-input"
          style={{ flex: '1 1 200px' }}
          placeholder="Search title or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-select" style={{ width: '150px' }} value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          <option value="general">General</option>
          <option value="academic">Academic</option>
          <option value="exam">Exam</option>
          <option value="placement">Placement</option>
          <option value="urgent">Urgent</option>
        </select>
        <select className="form-select" style={{ width: '140px' }} value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}>
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select className="form-select" style={{ width: '150px' }} value={`${sortBy}:${order}`} onChange={(e) => { const [s, o] = e.target.value.split(':'); setSortBy(s); setOrder(o); }}>
          <option value="publishedAt:desc">Newest First</option>
          <option value="publishedAt:asc">Oldest First</option>
          <option value="title:asc">Title (A-Z)</option>
        </select>
        <button type="submit" className="btn btn-secondary">
          <Search size={15} /> Search
        </button>
      </form>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : items.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No announcements match your filters.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.map((item) => (
            <div key={item._id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                    <span className="badge badge-purple">{item.category}</span>
                    <span className={`badge ${item.priority === 'high' ? 'badge-red' : item.priority === 'medium' ? 'badge-yellow' : 'badge-green'}`}>
                      {item.priority}
                    </span>
                    <span className="badge badge-blue">{item.targetAudience}</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Megaphone size={17} color="#a78bfa" /> {item.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '0.75rem' }}>{item.content}</p>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    By {item.authorId?.fullName || 'Staff'} • {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                  </div>
                </div>
                {(user?.role === 'ADMIN' || (user?.role === 'FACULTY' && item.authorId?._id === user?._id)) && (
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(item._id)}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span style={{ alignSelf: 'center', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button className="btn btn-secondary btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        message="Are you sure you want to permanently remove this announcement?"
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
