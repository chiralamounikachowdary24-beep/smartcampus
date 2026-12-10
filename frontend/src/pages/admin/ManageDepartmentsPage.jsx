import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';
import ConfirmModal from '../../components/ConfirmModal';

export default function ManageDepartmentsPage() {
  const { addToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ department_name: '', department_code: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.data || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/departments', form);
      addToast('Department created', 'success');
      setForm({ department_name: '', department_code: '', description: '' });
      loadDepartments();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/departments/${deleteTarget}`);
      addToast('Department deleted', 'success');
      setDeleteTarget(null);
      loadDepartments();
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Departments</h1>
          <p className="page-subtitle">SQLite relational departments table with foreign-key links</p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Add Department</h3>
        <div className="grid-cards">
          <div className="form-group">
            <label className="form-label">Department Name *</label>
            <input className="form-input" value={form.department_name} onChange={(e) => setForm({ ...form, department_name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Code *</label>
            <input className="form-input" placeholder="e.g. CSE" value={form.department_code} onChange={(e) => setForm({ ...form, department_code: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary"><Plus size={16} /> Add Department</button>
      </form>

      <div className="glass-card">
        {loading ? (
          <SkeletonLoader rows={3} />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Students</th>
                  <th>Faculty</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.id}>
                    <td><span className="badge badge-purple">{d.department_code}</span></td>
                    <td><strong>{d.department_name}</strong></td>
                    <td>{d.student_count ?? 0}</td>
                    <td>{d.faculty_count ?? 0}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(d.id)}>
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
        title="Delete Department"
        message="Delete this department? Linked students/faculty will have department_id set to NULL."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
