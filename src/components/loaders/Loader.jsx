function Loader({ text = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center gap-3 py-5 ${
        fullHeight ? 'min-vh-100' : ''
      }`.trim()}
    >
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{text}</span>
      </div>
      <span className="small cc-text-muted fw-medium">{text}</span>
    </div>
  );
}

export default Loader;
