import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from './StateFeedback';

function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  loading = false,
  error = '',
  onRetry,
  searchPlaceholder = 'Search records...',
  searchable = true,
  filters = [],
  pageSize = 8,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or add a new record.',
  emptyAction,
  toolbarExtra,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
    setCurrentPage(1);
  };

  const handleFilterChange = (key, value) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const processedRows = useMemo(() => {
    let rows = [...data];

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      rows = rows.filter((row) =>
        columns.some((col) => {
          if (col.searchable === false) return false;
          const val = col.accessor ? row[col.accessor] : null;
          return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
        })
      );
    }

    filters.forEach((filter) => {
      const selected = filterValues[filter.key];
      if (selected && selected !== 'all') {
        rows = rows.filter((row) => String(row[filter.key]) === String(selected));
      }
    });

    if (sortConfig.key) {
      rows.sort((a, b) => {
        const aVal = a[sortConfig.key] ?? '';
        const bVal = b[sortConfig.key] ?? '';
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }
        return sortConfig.direction === 'asc'
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });
    }

    return rows;
  }, [data, columns, searchTerm, filters, filterValues, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(processedRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedRows = processedRows.slice(startIndex, startIndex + pageSize);

  return (
    <div className="card">
      {(searchable || filters.length > 0 || toolbarExtra) && (
        <div className="table-toolbar">
          {searchable && (
            <div className="table-search">
              <Search size={15} className="table-search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={searchPlaceholder}
              />
            </div>
          )}

          <div className="table-filters">
            {filters.map((filter) => (
              <select
                key={filter.key}
                className="table-filter-select"
                value={filterValues[filter.key] || 'all'}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                aria-label={filter.label}
              >
                <option value="all">{filter.allLabel || `All ${filter.label}`}</option>
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ))}
            {toolbarExtra}
          </div>
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState description={error} onRetry={onRetry} />
      ) : paginatedRows.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      ) : (
        <>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key || col.accessor || col.header}
                      className={col.sortable ? 'sortable' : ''}
                      onClick={() => col.sortable && col.accessor && handleSort(col.accessor)}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        {col.header}
                        {col.sortable && <ArrowUpDown size={13} />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((row, idx) => (
                  <tr key={row[rowKey] || row._id || idx}>
                    {columns.map((col) => (
                      <td key={col.key || col.accessor || col.header}>
                        {col.render ? col.render(row, startIndex + idx) : row[col.accessor]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-pagination">
            <span>
              Showing {startIndex + 1}–{Math.min(startIndex + pageSize, processedRows.length)} of{' '}
              {processedRows.length} entries
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <span style={{ padding: '0 6px', fontWeight: 600 }}>
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DataTable;
