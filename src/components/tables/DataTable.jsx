import EmptyState from '../common/EmptyState.jsx';
import Loader from '../loaders/Loader.jsx';

function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  emptyTitle = 'No records available',
  emptyDescription = 'There is nothing to display here yet.',
  emptyIcon = 'bi-table',
  keyField = 'id',
}) {
  if (isLoading) {
    return <Loader text="Loading records..." />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="cc-surface overflow-hidden">
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={col.headerClassName || ''}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={row[keyField] || rowIndex}>
                {columns.map((col) => (
                  <td key={col.key} className={col.cellClassName || ''}>
                    {typeof col.render === 'function' ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
