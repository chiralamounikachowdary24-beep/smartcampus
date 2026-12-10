import { useState } from 'react';
import { Save } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function StudentProfile() {
  const { user, profile, refreshUser } = useAuth();
  const { addToast } = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || user?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!profile?.id) return;
    setSaving(true);
    try {
      await api.put(`/students/${profile.id}`, { full_name: fullName, phone });
      await refreshUser();
      addToast('Profile updated in SQLite & MongoDB!', 'success');
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Student Profile</h1>
          <p className="page-subtitle">Synchronized across MongoDB (User) and SQLite (Student)</p>
        </div>
      </div>

      <div className="glass-card" style={{ maxWidth: '580px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem', fontSize: '0.88rem' }}>
          <div><span style={{ color: 'var(--text-dim)' }}>Student ID:</span> <strong>{profile?.student_id || 'N/A'}</strong></div>
          <div><span style={{ color: 'var(--text-dim)' }}>Email:</span> <strong>{user?.email}</strong></div>
          <div><span style={{ color: 'var(--text-dim)' }}>Department:</span> <strong>{profile?.department_name || 'Unassigned'}</strong></div>
          <div><span style={{ color: 'var(--text-dim)' }}>Year / Section:</span> <strong>Year {profile?.year || 1} ({profile?.section || 'A'})</strong></div>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
