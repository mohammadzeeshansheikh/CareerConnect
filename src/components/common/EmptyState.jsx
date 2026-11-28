function EmptyState({
  icon = 'bi-inbox',
  title = 'No results found',
  description = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="cc-card p-4 p-md-5 text-center my-3">
      <div
        className="cc-icon-box cc-badge-soft-primary mx-auto mb-3"
        style={{ width: '64px', height: '64px', fontSize: '1.75rem' }}
      >
        <i className={`bi ${icon}`}></i>
      </div>
      <h3 className="h5 fw-semibold mb-2">{title}</h3>
      <p className="cc-text-muted mb-3 mx-auto" style={{ maxWidth: '420px' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary px-4" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
