const STATUS_TONES = {
  Pending: 'cc-badge-soft-warning',
  'Under Review': 'cc-badge-soft-primary',
  Shortlisted: 'cc-badge-soft-accent',
  'Interview Scheduled': 'cc-badge-soft-primary',
  Accepted: 'cc-badge-soft-success',
  Applied: 'cc-badge-tracker-applied',
  Interviewing: 'cc-badge-tracker-interviewing',
  Offered: 'cc-badge-tracker-offered',
  Active: 'cc-badge-soft-success',
  Approved: 'cc-badge-soft-success',
  'Full-Time': 'cc-badge-soft-primary',
  Internship: 'cc-badge-soft-accent',
  Contract: 'cc-badge-soft-warning',
  'Part-Time': 'cc-badge-soft-primary',
  Rejected: 'cc-badge-soft-danger',
  Inactive: 'cc-badge-soft-danger',
  Withdrawn: 'cc-badge-soft-warning',
};

const STATUS_ICONS = {
  Applied: 'bi-send-check-fill',
  Interviewing: 'bi-chat-dots-fill',
  Offered: 'bi-award-fill',
};

function StatusBadge({ status, className = '' }) {
  const toneClass = STATUS_TONES[status] || 'cc-badge-soft-primary';
  const iconClass = STATUS_ICONS[status];

  return (
    <span
      className={`badge rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 fw-semibold ${toneClass} ${className}`.trim()}
    >
      {iconClass && <i className={`bi ${iconClass}`} aria-hidden="true"></i>}
      <span>{status}</span>
    </span>
  );
}

export default StatusBadge;
