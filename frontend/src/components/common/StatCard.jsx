function StatCard({ label, value, meta, icon: Icon, variant = 'royal' }) {
  return (
    <div className={`stat-card stat-${variant}`}>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {meta && <div className="stat-meta">{meta}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon ${variant}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}

export default StatCard;
