function Modal({
  show,
  title,
  size = 'lg',
  onClose,
  children,
  footer = null,
  disableClose = false,
}) {
  if (!show) {
    return null;
  }

  const sizeClass =
    size === 'sm'
      ? 'modal-sm'
      : size === 'xl'
      ? 'modal-xl'
      : size === 'lg'
      ? 'modal-lg'
      : '';

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1055 }}
    >
      <div className={`modal-dialog modal-dialog-centered modal-dialog-scrollable ${sizeClass}`.trim()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title fw-bold">{title}</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close modal"
              disabled={disableClose}
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body">{children}</div>
          {footer && <div className="modal-footer">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export default Modal;
