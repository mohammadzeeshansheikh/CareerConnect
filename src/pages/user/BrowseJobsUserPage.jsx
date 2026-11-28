import { useEffect, useMemo, useState } from 'react';
import JobCard from '../../components/cards/JobCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import FilterSidebar from '../../components/common/FilterSidebar.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import { categoryService } from '../../services/categoryService.js';
import { jobService } from '../../services/jobService.js';
import { APP_CONFIG } from '../../utils/constants.js';

const REFERENCE_TODAY = new Date('2026-11-28T00:00:00Z');

function BrowseJobsUserPage() {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [filters, setFilters] = useState({
    category: '',
    location: '',
    jobType: '',
    experienceLevel: '',
    salaryRange: '',
    workMode: '',
    datePosted: '',
  });

  useEffect(() => {
    let active = true;
    Promise.all([jobService.getAll(), categoryService.getAll()])
      .then(([jobData, catData]) => {
        if (!active) return;
        setJobs(jobData.filter((item) => item.status !== 'Inactive'));
        setCategories(catData.filter((item) => item.status !== 'Inactive'));
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load job listings.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(jobs.map((job) => job.location))).sort(),
    [jobs]
  );

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchTerm('');
    setSortBy('newest');
    setCurrentPage(1);
    setFilters({
      category: '',
      location: '',
      jobType: '',
      experienceLevel: '',
      salaryRange: '',
      workMode: '',
      datePosted: '',
    });
  };

  const filteredJobs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const matched = jobs.filter((job) => {
      if (term) {
        const haystack = `${job.title} ${job.companyName} ${job.category} ${job.location} ${(job.skills || []).join(' ')}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      if (filters.category && job.category !== filters.category) return false;
      if (
        filters.location &&
        !job.location.toLowerCase().includes(filters.location.toLowerCase())
      ) {
        return false;
      }
      if (filters.jobType && job.jobType !== filters.jobType) return false;
      if (filters.experienceLevel && job.experienceLevel !== filters.experienceLevel) {
        return false;
      }
      if (filters.workMode && job.workMode !== filters.workMode) return false;

      if (filters.salaryRange) {
        const numeric = job.salaryNumeric || 0;
        if (filters.salaryRange === 'under-8' && numeric >= 800000) return false;
        if (filters.salaryRange === '8-16' && (numeric < 800000 || numeric > 1600000)) {
          return false;
        }
        if (filters.salaryRange === '16-plus' && numeric <= 1600000) return false;
      }

      if (filters.datePosted) {
        const daysLimit = Number(filters.datePosted);
        const postedTime = new Date(`${job.postedDate}T00:00:00Z`).getTime();
        const diffDays = (REFERENCE_TODAY.getTime() - postedTime) / (1000 * 60 * 60 * 24);
        if (diffDays > daysLimit) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'salary-desc') {
        return (b.salaryNumeric || 0) - (a.salaryNumeric || 0);
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      return (b.postedDate || '').localeCompare(a.postedDate || '');
    });
  }, [jobs, filters, searchTerm, sortBy]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const pageSize = APP_CONFIG.DEFAULT_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedJobs = filteredJobs.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-lg-7">
            <h1 className="h3 fw-bold mb-1">Browse Jobs & Internships</h1>
            <p className="cc-text-muted mb-0">
              Filter verified openings by skills, salary range, work mode, and experience level.
            </p>
          </div>
          <div className="col-lg-5">
            <SearchBar
              value={searchTerm}
              onChange={handleSearchChange}
              onClear={() => handleSearchChange('')}
              placeholder="Search title, skill, or company..."
              ariaLabel="Search jobs in candidate portal"
            />
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          onClick={() => handleFilterChange('category', '')}
          className={`btn btn-sm ${
            filters.category === '' ? 'btn-primary' : 'btn-outline-secondary'
          }`}
        >
          All Categories
        </button>
        {categories.map((category) => (
          <button
            type="button"
            key={category.id}
            onClick={() => handleFilterChange('category', category.name)}
            className={`btn btn-sm ${
              filters.category === category.name ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="d-lg-none mb-3">
        <button
          type="button"
          onClick={() => setShowMobileFilters((prev) => !prev)}
          className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-between"
          aria-expanded={showMobileFilters}
        >
          <span>
            <i className="bi bi-funnel-fill text-primary me-2"></i>
            {showMobileFilters ? 'Hide Filters' : 'Filter Opportunities'}
            {activeFilterCount > 0 && (
              <span className="badge rounded-pill cc-badge-soft-primary ms-2">
                {activeFilterCount}
              </span>
            )}
          </span>
          <i className={`bi ${showMobileFilters ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
        </button>
      </div>

      <div className="row g-4">
        <div className={`col-lg-3 ${showMobileFilters ? 'd-block' : 'd-none d-lg-block'}`}>
          <FilterSidebar
            filters={filters}
            categories={categories}
            locations={uniqueLocations}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
          />
        </div>

        <div className="col-lg-9">
          <div className="cc-surface p-3 mb-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
            <div className="small fw-medium">
              Showing <strong className="cc-text-strong">{filteredJobs.length}</strong>{' '}
              {filteredJobs.length === 1 ? 'opportunity' : 'opportunities'}
            </div>

            <div className="d-flex align-items-center gap-2">
              <label htmlFor="userSortJobs" className="small cc-text-muted text-nowrap mb-0">
                Sort by:
              </label>
              <select
                id="userSortJobs"
                className="form-select form-select-sm"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="newest">Newest First</option>
                <option value="salary-desc">Highest Salary</option>
                <option value="title-asc">Title (A–Z)</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <SkeletonLoader count={6} colClass="col-md-6" />
          ) : paginatedJobs.length === 0 ? (
            <EmptyState
              icon="bi-briefcase"
              title="No matching jobs found"
              description="Try clearing a few filters or searching with broader keywords."
              actionLabel="Reset Filters"
              onAction={handleReset}
            />
          ) : (
            <>
              <div className="row g-4">
                {paginatedJobs.map((job) => (
                  <div className="col-md-6" key={job.id}>
                    <JobCard job={job} />
                  </div>
                ))}
              </div>
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default BrowseJobsUserPage;
