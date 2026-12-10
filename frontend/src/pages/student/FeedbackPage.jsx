import { useEffect, useState } from 'react';
import { Star, Send } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function FeedbackPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ subject: '', message: '', rating: '5' });

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const res = await api.get('/feedback');
      setItems(res.data.data.items || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/feedback', { ...form, rating: Number(form.rating) });
      addToast('Thank you for your feedback!', 'success');
      setForm({ subject: '', message: '', rating: '5' });
      fetchFeedback();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Feedback</h1>
          <p className="page-subtitle">Share ratings and suggestions with campus administration</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card" style={{ marginBottom: '1.5rem', maxWidth: '640px' }}>
        <h3 style={{ marginBottom: '1rem' }}>Submit Feedback</h3>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Rating (1–5)</label>
            <select className="form-select" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Message</label>
          <textarea className="form-textarea" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
        </div>
        <button type="submit" className="btn btn-primary"><Send size={15} /> Submit Feedback</button>
      </form>

      <div className="glass-card">
        <h3 style={{ marginBottom: '1rem' }}>My Submitted Feedback</h3>
        {loading ? (
          <SkeletonLoader rows={3} />
        ) : items.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No feedback submitted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {items.map((f) => (
              <div key={f._id} style={{ padding: '0.85rem', background: 'rgba(8,13,28,0.55)', borderRadius: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{f.subject}</strong>
                  <span className="badge badge-yellow"><Star size={12} style={{ marginRight: '0.25rem' }} /> {f.rating}/5</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.35rem' }}>{f.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
