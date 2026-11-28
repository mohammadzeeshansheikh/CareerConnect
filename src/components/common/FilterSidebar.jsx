function FilterSidebar({
  filters,
  categories = [],
  locations = [],
  onFilterChange,
  onReset,
}) {
  return (
    <aside className="cc-card p-4">
      <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
        <h2 className="h6 fw-bold mb-0">
          <i className="bi bi-funnel-fill text-primary me-2"></i>
          Filter Opportunities
        </h2>
        <button
          type="button"
          className="btn btn-link btn-sm text-decoration-none p-0"
          onClick={onReset}
        >
          Reset All
        </button>
      </div>

      <div className="mb-3">
        <label htmlFor="filterCategory" className="form-label small fw-semibold">
          Category
        </label>
        <select
          id="filterCategory"
          className="form-select form-select-sm"
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id || cat.name} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterLocation" className="form-label small fw-semibold">
          Location
        </label>
        <select
          id="filterLocation"
          className="form-select form-select-sm"
          value={filters.location}
          onChange={(e) => onFilterChange('location', e.target.value)}
        >
          <option value="">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterJobType" className="form-label small fw-semibold">
          Job Type
        </label>
        <select
          id="filterJobType"
          className="form-select form-select-sm"
          value={filters.jobType}
          onChange={(e) => onFilterChange('jobType', e.target.value)}
        >
          <option value="">All Job Types</option>
          <option value="Full-Time">Full-Time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
          <option value="Part-Time">Part-Time</option>
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterExperience" className="form-label small fw-semibold">
          Experience Level
        </label>
        <select
          id="filterExperience"
          className="form-select form-select-sm"
          value={filters.experienceLevel}
          onChange={(e) => onFilterChange('experienceLevel', e.target.value)}
        >
          <option value="">All Levels</option>
          <option value="Entry Level">Entry Level</option>
          <option value="Mid-Level">Mid-Level</option>
          <option value="Senior">Senior</option>
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterSalary" className="form-label small fw-semibold">
          Salary Range
        </label>
        <select
          id="filterSalary"
          className="form-select form-select-sm"
          value={filters.salaryRange}
          onChange={(e) => onFilterChange('salaryRange', e.target.value)}
        >
          <option value="">Any Salary</option>
          <option value="under-8">Up to ₹8 LPA / Stipend</option>
          <option value="8-16">₹8 – ₹16 LPA</option>
          <option value="16-plus">₹16 LPA+</option>
        </select>
      </div>

      <div className="mb-3">
        <label htmlFor="filterWorkMode" className="form-label small fw-semibold">
          Work Mode
        </label>
        <select
          id="filterWorkMode"
          className="form-select form-select-sm"
          value={filters.workMode}
          onChange={(e) => onFilterChange('workMode', e.target.value)}
        >
          <option value="">All Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-Site">On-Site</option>
        </select>
      </div>

      <div>
        <label htmlFor="filterDatePosted" className="form-label small fw-semibold">
          Date Posted
        </label>
        <select
          id="filterDatePosted"
          className="form-select form-select-sm"
          value={filters.datePosted}
          onChange={(e) => onFilterChange('datePosted', e.target.value)}
        >
          <option value="">Any Time</option>
          <option value="1">Last 24 Hours</option>
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
        </select>
      </div>
    </aside>
  );
}

export default FilterSidebar;
