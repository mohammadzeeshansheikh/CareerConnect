import { useEffect, useMemo, useState } from 'react';
import CompanyCard from '../../components/cards/CompanyCard.jsx';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import { companyService } from '../../services/companyService.js';

const COMPANIES_PER_PAGE = 6;

function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((data) => {
        if (!active) return;
        setCompanies(data.filter((item) => item.status !== 'Inactive'));
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load companies.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const industries = useMemo(
    () => Array.from(new Set(companies.map((company) => company.industry))).sort(),
    [companies]
  );

  const filteredCompanies = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return companies.filter((company) => {
      if (selectedIndustry && company.industry !== selectedIndustry) return false;
      if (term) {
        const text = `${company.name} ${company.industry} ${company.location} ${company.description}`.toLowerCase();
        if (!text.includes(term)) return false;
      }
      return true;
    });
  }, [companies, searchTerm, selectedIndustry]);

  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / COMPANIES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCompanies = filteredCompanies.slice(
    (safePage - 1) * COMPANIES_PER_PAGE,
    safePage * COMPANIES_PER_PAGE
  );

  const handleReset = () => {
    setSearchTerm('');
    setSelectedIndustry('');
    setCurrentPage(1);
  };

  return (
    <>
      <section className="cc-hero py-5">
        <div className="container">
          <Breadcrumb items={[{ label: 'Companies' }]} />
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <h1 className="display-6 fw-bold mb-2">Verified Partner Companies</h1>
              <p className="cc-text-muted mb-0">
                Discover top employers hiring across engineering, design, FinTech, and analytics.
              </p>
            </div>
            <div className="col-lg-5">
              <SearchBar
                value={searchTerm}
                onChange={(val) => {
                  setSearchTerm(val);
                  setCurrentPage(1);
                }}
                onClear={() => setSearchTerm('')}
                placeholder="Search company name, industry, or city..."
                ariaLabel="Search companies"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="cc-section">
        <div className="container">
          {error && <div className="alert alert-danger mb-4">{error}</div>}

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedIndustry('');
                  setCurrentPage(1);
                }}
                className={`btn btn-sm ${
                  selectedIndustry === '' ? 'btn-primary' : 'btn-outline-secondary'
                }`}
              >
                All Industries
              </button>
              {industries.map((industry) => (
                <button
                  type="button"
                  key={industry}
                  onClick={() => {
                    setSelectedIndustry(industry);
                    setCurrentPage(1);
                  }}
                  className={`btn btn-sm ${
                    selectedIndustry === industry ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                >
                  {industry}
                </button>
              ))}
            </div>

            <span className="small cc-text-muted">
              {filteredCompanies.length} {filteredCompanies.length === 1 ? 'company' : 'companies'}
            </span>
          </div>

          {isLoading ? (
            <SkeletonLoader count={6} colClass="col-md-6 col-lg-4" />
          ) : paginatedCompanies.length === 0 ? (
            <EmptyState
              icon="bi-buildings"
              title="No matching companies"
              description="Try clearing your search term or selecting another industry category."
              actionLabel="Reset Filters"
              onAction={handleReset}
            />
          ) : (
            <>
              <div className="row g-4">
                {paginatedCompanies.map((company) => (
                  <div className="col-md-6 col-lg-4" key={company.id}>
                    <CompanyCard company={company} />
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
      </section>
    </>
  );
}

export default CompaniesPage;
