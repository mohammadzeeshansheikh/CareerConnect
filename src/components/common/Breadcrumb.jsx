import { Link } from 'react-router-dom';

function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3">
      <ol className="breadcrumb mb-0 small">
        <li className="breadcrumb-item">
          <Link to="/" className="text-decoration-none">
            <i className="bi bi-house-door-fill me-1"></i>
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return isLast || !item.to ? (
            <li
              key={item.label}
              className="breadcrumb-item active cc-text-muted"
              aria-current="page"
            >
              {item.label}
            </li>
          ) : (
            <li key={item.label} className="breadcrumb-item">
              <Link to={item.to} className="text-decoration-none">
                {item.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
