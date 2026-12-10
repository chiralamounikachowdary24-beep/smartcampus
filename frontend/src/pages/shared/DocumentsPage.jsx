import { useEffect, useState } from 'react';
import { Upload, Download, Trash2, FileText } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';
import ConfirmModal from '../../components/ConfirmModal';

export default function DocumentsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ title: '', subject: 'General', department: 'CSE', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/documents', { params: { limit: 30 } });
      setDocs(res.data.data.items);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Please select a file first', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', form.title || file.name);
      fd.append('subject', form.subject);
      fd.append('department', form.department);
      fd.append('description', form.description);

      await api.post('/documents/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast('File uploaded & verified successfully!', 'success');
      setFile(null);
      setForm({ title: '', subject: 'General', department: 'CSE', description: '' });
      fetchDocs();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`/documents/${doc._id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      addToast(extractErrorMessage(err, 'Download failed'), 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/documents/${deleteTarget}`);
      addToast('File deleted', 'success');
      setDeleteTarget(null);
      fetchDocs();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents & Learning Materials</h1>
          <p className="page-subtitle">Multer file uploads, Buffer inspection, and authorized stream downloads</p>
        </div>
      </div>

      <form onSubmit={handleUpload} className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>
          {user?.role === 'STUDENT' ? 'Upload Student Document' : 'Upload Learning Material'}
        </h3>
        <div className="grid-cards">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Document title" />
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <input className="form-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Select File (PDF, DOC, TXT, CSV, PNG, JPG – Max 5 MB)</label>
          <input type="file" className="form-input" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={uploading}>
          <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload File'}
        </button>
      </form>

      <div className="glass-card">
        {loading ? (
          <SkeletonLoader rows={4} />
        ) : docs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No documents uploaded yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Size</th>
                  <th>Uploaded By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={16} color="#a78bfa" />
                        <div>
                          <div style={{ fontWeight: 600 }}>{d.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{d.originalName}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-purple">{d.category.replace('_', ' ')}</span></td>
                    <td>{d.subject}</td>
                    <td>{(d.fileSize / 1024).toFixed(1)} KB</td>
                    <td>{d.uploadedBy?.fullName || 'User'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(d)}>
                          <Download size={14} /> Download
                        </button>
                        {(user?.role === 'ADMIN' || d.uploadedBy?._id === user?._id) && (
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(d._id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete File"
        message="This will remove both the database metadata and the physical file from server storage."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
