function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  ariaLabel = 'Search',
  className = '',
}) {
  return (
    <div className={`input-group ${className}`.trim()}>
      <span className="input-group-text">
        <i className="bi bi-search text-primary"></i>
      </span>
      <input
        type="text"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && onClear && (
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onClear}
          aria-label="Clear search"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      )}
    </div>
  );
}

export default SearchBar;
