import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function StudentDirectoryPage() {
  const { addToast } = useToast();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStudents = async (query = '') => {
    setLoading(true);
    try {
      const res = await api.get('/students', { params: { search: query } });
      setStudents(res.data.data || []);
    } catch (err) {
      addToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Directory</h1>
          <p className="page-subtitle">SQLite relational student records joined with departments</p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchStudents(search);
        }}
        className="glass-card"
        style={{ marginBottom: '1.25rem', display: 'flex', gap: '0.75rem' }}
      >
        <input
          className="form-input"
          placeholder="Search by name, email, or student ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-secondary">
          <Search size={15} /> Search
        </button>
      </form>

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
                    <td><span className={`badge ${s.status === 'active' ? 'badge-green' : 'badge-yellow'}`}>{s.status}</span></td>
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
