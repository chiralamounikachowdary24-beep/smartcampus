import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';
import ConfirmModal from '../../components/ConfirmModal';

export default function ManageStudentsPage() {
  const { addToast } = useToast();
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    studentId: '',
    departmentId: '',
    year: '1',
    section: 'A',
    password: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, dRes] = await Promise.all([api.get('/students'), api.get('/departments')]);
      setStudents(sRes.data.data || []);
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
      await api.post('/students', {
        ...form,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        year: Number(form.year),
      });
      addToast('Student created successfully!', 'success');
      setShowCreate(false);
      setForm({ fullName: '', email: '', phone: '', studentId: '', departmentId: '', year: '1', section: 'A', password: '' });
      loadData();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${deleteTarget}`);
      addToast('Student deleted', 'success');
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
          <h1 className="page-title">Manage Students</h1>
          <p className="page-subtitle">Create, inspect, and remove student records across MongoDB & SQLite</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          <Plus size={16} /> Add Student
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Provision Student</h3>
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
              <label className="form-label">Student ID</label>
              <input className="form-input" placeholder="Auto-generated if blank" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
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
              <input type="password" className="form-input" placeholder="Default: Student@123" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Create Student</button>
        </form>
      )}

      <div className="glass-card">
        {loading ? (
          <SkeletonLoader rows={5} />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Year / Sec</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.student_id}</strong></td>
                    <td>{s.full_name}</td>
                    <td>{s.email}</td>
                    <td>{s.department_code || '-'}</td>
                    <td>Y{s.year} / {s.section}</td>
                    <td><span className="badge badge-green">{s.status}</span></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(s.id)}>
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
        title="Delete Student"
        message="This will remove the student from SQLite and delete their MongoDB login account."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
