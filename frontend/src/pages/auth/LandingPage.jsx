import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Database, Layers, FileCode2, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardPath =
    user?.role === 'ADMIN' ? '/admin' : user?.role === 'FACULTY' ? '/faculty' : '/student';

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1.5rem', maxWidth: '1180px', margin: '0 auto' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '4rem',
        }}
      >
        <div className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800 }}>
          CampusConnect
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {user ? (
            <Link to={dashboardPath} className="btn btn-primary">
              Go to Dashboard <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary">
                Student Registration
              </Link>
            </>
          )}
        </div>
      </header>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 4rem' }}
      >
        <span className="badge badge-purple" style={{ marginBottom: '1rem' }}>
          <Sparkles size={13} style={{ marginRight: '0.35rem' }} />
          Backend Development Fundamentals – Full-Stack Project
        </span>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.25rem' }}>
          Smart Campus Management powered by{' '}
          <span className="gradient-text">Node.js, SQLite & MongoDB</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.08rem', marginBottom: '2rem' }}>
          A centralized platform connecting Students, Faculty, and Administrators with custom JWT
          authentication, Role-Based Access Control, relational & NoSQL persistence, file handling,
          and Node.js streaming CSV reports.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary">
            Create Student Account <ArrowRight size={16} />
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Portal Login
          </Link>
        </div>
      </motion.section>

      <section className="grid-cards">
        {[
          {
            icon: ShieldCheck,
            title: 'Custom JWT & RBAC',
            desc: 'Built from scratch with bcryptjs password hashing, HTTP-only cookies, and strict role middleware.',
          },
          {
            icon: Database,
            title: 'Dual Database Architecture',
            desc: 'SQLite relational tables with foreign keys & joins paired with MongoDB Atlas (Mongoose + Native Driver).',
          },
          {
            icon: Layers,
            title: 'REST APIs & Validation',
            desc: 'Modular Express routers with express-validator, Helmet, CORS, rate limiting, and centralized error logs.',
          },
          {
            icon: FileCode2,
            title: 'Files, Buffers & Streams',
            desc: 'Multer document uploads, fs async/callback demos, and Transform-stream CSV report exports.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card">
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'rgba(139, 92, 246, 0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                }}
              >
                <Icon color="#a78bfa" size={22} />
              </div>
              <h3 style={{ fontSize: '1.08rem', marginBottom: '0.5rem' }}>{item.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{item.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
