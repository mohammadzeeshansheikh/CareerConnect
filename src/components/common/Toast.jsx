function Toast({ show, message, variant = 'success', onClose }) {
  if (!show || !message) {
    return null;
  }

  const iconMap = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-octagon-fill',
    warning: 'bi-exclamation-triangle-fill',
    info: 'bi-info-circle-fill',
  };

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1080, maxWidth: '380px', width: '100%' }}
      role="status"
      aria-live="polite"
    >
      <div className={`alert alert-${variant} shadow-lg d-flex align-items-center justify-content-between gap-2 mb-0`}>
        <div className="d-flex align-items-center gap-2 small fw-medium">
          <i className={`bi ${iconMap[variant] || iconMap.info} fs-5`}></i>
          <span>{message}</span>
        </div>
        <button
          type="button"
          className="btn-close btn-sm"
          aria-label="Close notification"
          onClick={onClose}
        ></button>
      </div>
    </div>
  );
}

export default Toast;
