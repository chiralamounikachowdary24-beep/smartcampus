import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, ArrowLeft } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    studentId: '',
    departmentId: '',
    year: '1',
    section: 'A',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/departments')
      .then((res) => setDepartments(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({
        ...form,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        year: Number(form.year),
      });
      addToast('Student account created successfully!', 'success');
      navigate('/student');
    } catch (err) {
      addToast(extractErrorMessage(err, 'Registration failed'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ width: '100%', maxWidth: '540px' }}
      >
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
          }}
        >
          <ArrowLeft size={15} /> Back to Home
        </Link>

        <h2 style={{ fontSize: '1.6rem', marginBottom: '0.3rem' }}>Student Registration</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
          Public registration provisions STUDENT accounts only.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input name="fullName" className="form-input" value={form.fullName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input name="email" type="email" className="form-input" value={form.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input name="phone" className="form-input" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Student ID (optional)</label>
              <input name="studentId" className="form-input" placeholder="e.g. STU-2026-101" value={form.studentId} onChange={handleChange} />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select name="departmentId" className="form-select" value={form.departmentId} onChange={handleChange}>
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.department_name} ({d.department_code})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select name="year" className="form-select" value={form.year} onChange={handleChange}>
                  {[1, 2, 3, 4].map((y) => (
                    <option key={y} value={y}>Year {y}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Section</label>
                <input name="section" className="form-input" value={form.section} onChange={handleChange} maxLength={5} />
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                name="password"
                type="password"
                className="form-input"
                placeholder="Min 8 chars, A-Z, a-z, 0-9"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input
                name="confirmPassword"
                type="password"
                className="form-input"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            <UserPlus size={16} />
            {submitting ? 'Creating Account...' : 'Register Student Account'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
