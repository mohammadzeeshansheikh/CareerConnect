function SkeletonLoader({ count = 3, colClass = 'col-md-6 col-lg-4' }) {
  return (
    <div className="row g-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div className={colClass} key={idx}>
          <div className="cc-card p-4 h-100 placeholder-glow">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span
                className="placeholder rounded-3"
                style={{ width: '54px', height: '54px' }}
              ></span>
              <div className="flex-grow-1">
                <span className="placeholder col-8 mb-2 d-block rounded"></span>
                <span className="placeholder col-5 d-block rounded"></span>
              </div>
            </div>
            <span className="placeholder col-10 mb-2 d-block rounded"></span>
            <span className="placeholder col-7 mb-4 d-block rounded"></span>
            <div className="pt-3 border-top d-flex justify-content-between">
              <span className="placeholder col-4 rounded"></span>
              <span className="placeholder col-3 rounded"></span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default SkeletonLoader;
