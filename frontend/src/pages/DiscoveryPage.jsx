import { useCallback, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import { DiscoveryFilters } from '../components/DiscoveryFilters';
import { ListingCard } from '../components/ListingCard';
import { Pagination } from '../components/Pagination';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import './DiscoveryPage.css';

const PAGE_LIMIT = 12;

const DEFAULT_FILTERS = {
  search: '',
  categoryId: '',
  available: '',
  minPrice: '',
  maxPrice: '',
  dietaryTag: '',
  minDiscount: '',
  pickupDate: '',
  sort: 'createdAt:desc',
};

function parseAznToQepik(value) {
  const trimmed = value.trim();
  if (!trimmed) return { valid: true, qepik: undefined };
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) {
    return { valid: false, qepik: undefined };
  }
  return { valid: true, qepik: Math.round(num * 100) };
}

export function DiscoveryPage() {
  const { users } = useUser();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const loadCategories = useCallback(async (signal) => {
    const response = await apiRequest('/categories', { signal });
    return response.data || [];
  }, []);

  const { data: fetchedCategories } = useAsync(loadCategories, {
    initialData: [],
  });
  const categories = useMemo(() => fetchedCategories || [], [fetchedCategories]);

  const categoriesById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const usersById = useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users],
  );

  const minPriceParsed = parseAznToQepik(filters.minPrice);
  const maxPriceParsed = parseAznToQepik(filters.maxPrice);

  let priceRangeError = '';
  if (!minPriceParsed.valid || !maxPriceParsed.valid) {
    priceRangeError = 'Prices must be 0 or higher.';
  } else if (
    minPriceParsed.qepik !== undefined &&
    maxPriceParsed.qepik !== undefined &&
    minPriceParsed.qepik > maxPriceParsed.qepik
  ) {
    priceRangeError = 'Min price cannot be greater than max price.';
  }

  const [sortField, sortOrder] = filters.sort.split(':');
  const trimmedSearch = filters.search.trim();
  const normalizedDietaryTag = filters.dietaryTag.trim().toLowerCase();

  const loadListings = useCallback(
    (signal) =>
      apiRequest('/listings', {
        signal,
        params: {
          page,
          limit: PAGE_LIMIT,
          sort: sortField,
          order: sortOrder,
          search: trimmedSearch || undefined,
          categoryId: filters.categoryId || undefined,
          available: filters.available || undefined,
          minPrice: minPriceParsed.qepik,
          maxPrice: maxPriceParsed.qepik,
          dietaryTag: normalizedDietaryTag || undefined,
          minDiscount: filters.minDiscount || undefined,
          pickupDate: filters.pickupDate || undefined,
        },
      }),
    [
      page,
      sortField,
      sortOrder,
      trimmedSearch,
      filters.categoryId,
      filters.available,
      minPriceParsed.qepik,
      maxPriceParsed.qepik,
      normalizedDietaryTag,
      filters.minDiscount,
      filters.pickupDate,
    ],
  );

  const { data: result, loading, error, refetch } = useAsync(loadListings, {
    enabled: !priceRangeError,
    initialData: null,
  });

  const listings = result?.data || [];
  const pagination = result?.pagination || null;

  const hasActiveFilters = Object.keys(DEFAULT_FILTERS).some(
    (key) => filters[key] !== DEFAULT_FILTERS[key],
  );

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const startItem = pagination && pagination.totalItems > 0
    ? (pagination.page - 1) * pagination.limit + 1
    : 0;
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.totalItems)
    : 0;

  return (
    <div className="discovery-page">
      <div className="discovery-header">
        <div>
          <h1>Discover Surplus Food</h1>
          <p className="muted">
            Browse discounted surplus batches from local businesses and save
            your favourites.
          </p>
        </div>

        {pagination && !priceRangeError && (
          <p className="discovery-count" aria-live="polite">
            {pagination.totalItems === 0
              ? '0 batches found'
              : `Showing ${startItem}-${endItem} of ${pagination.totalItems} batches`}
          </p>
        )}
      </div>

      <DiscoveryFilters
        filters={filters}
        categories={categories}
        priceRangeError={priceRangeError}
        hasActiveFilters={hasActiveFilters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {priceRangeError ? (
        <section className="discovery-state">
          <p>Fix the price range above to view matching batches.</p>
        </section>
      ) : loading && listings.length === 0 ? (
        <section className="discovery-state" role="status" aria-live="polite">
          <p>Loading surplus batches...</p>
        </section>
      ) : error ? (
        <section
          className="discovery-state discovery-state--error"
          role="alert"
        >
          <h2>Could not load listings</h2>
          <p>{error.message}</p>
          <button type="button" className="btn btn--primary" onClick={refetch}>
            Retry
          </button>
        </section>
      ) : listings.length === 0 ? (
        <section className="discovery-state">
          <h2>No matching batches</h2>
          <p>Try adjusting or clearing your search and filters.</p>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleReset}
            >
              Reset filters
            </button>
          )}
        </section>
      ) : (
        <>
          <div
            className={`discovery-grid${loading ? ' discovery-grid--loading' : ''}`}
          >
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                categoryName={categoriesById.get(listing.categoryId)}
                provider={usersById.get(listing.providerId)}
              />
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
