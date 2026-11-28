function StatCard({ label, value, icon, tone = 'primary' }) {
  return (
    <div className="cc-card p-4 h-100 text-center">
      <div className={`cc-icon-box cc-badge-soft-${tone} mx-auto mb-3`}>
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="cc-heading fw-bold fs-2 cc-text-strong mb-1">{value}</div>
      <div className="small cc-text-muted fw-medium">{label}</div>
    </div>
  );
}

export default StatCard;
