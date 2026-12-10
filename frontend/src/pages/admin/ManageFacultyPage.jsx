import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';
import ConfirmModal from '../../components/ConfirmModal';

export default function ManageFacultyPage() {
  const { addToast } = useToast();
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    facultyId: '',
    departmentId: '',
    designation: 'Assistant Professor',
    password: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, dRes] = await Promise.all([api.get('/faculty'), api.get('/departments')]);
      setFaculty(fRes.data.data || []);
      setDepartments(dRes.data.data || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/faculty', {
        ...form,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
      });
      addToast('Faculty member provisioned!', 'success');
      setShowCreate(false);
      setForm({ fullName: '', email: '', phone: '', facultyId: '', departmentId: '', designation: 'Assistant Professor', password: '' });
      loadData();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/faculty/${deleteTarget}`);
      addToast('Faculty deleted', 'success');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Faculty</h1>
          <p className="page-subtitle">Admin-only provisioning of faculty accounts</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          <Plus size={16} /> Provision Faculty
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>New Faculty Member</h3>
          <div className="grid-cards">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Designation</label>
              <input className="form-input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">None</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.department_name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Password (optional)</label>
              <input type="password" className="form-input" placeholder="Default: Faculty@123" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Provision Faculty</button>
        </form>
      )}

      <div className="glass-card">
        {loading ? (
          <SkeletonLoader rows={4} />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Faculty ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.faculty_id}</strong></td>
                    <td>{f.full_name}</td>
                    <td>{f.email}</td>
                    <td>{f.designation}</td>
                    <td>{f.department_code || '-'}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(f.id)}>
                        <Trash2 size={14} />
                      </button>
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
        title="Delete Faculty"
        message="Remove this faculty member from SQLite and MongoDB?"
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
