export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const { page, totalPages, hasPreviousPage, hasNextPage } = pagination;

  return (
    <nav className="pagination" aria-label="Catalog pagination">
      <button
        type="button"
        className="btn btn--secondary"
        disabled={!hasPreviousPage}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span className="pagination__status">
        Page {page} of {totalPages}
      </span>

      <button
        type="button"
        className="btn btn--secondary"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
