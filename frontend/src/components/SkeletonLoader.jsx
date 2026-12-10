export default function SkeletonLoader({ rows = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: '48px', width: '100%' }} />
      ))}
    </div>
  );
}
