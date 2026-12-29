const DIETARY_SUGGESTIONS = [
  'vegetarian',
  'vegan',
  'halal',
  'gluten-free',
  'dairy-free',
];

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'updatedAt:desc', label: 'Recently updated' },
  { value: 'price:asc', label: 'Price: Low to high' },
  { value: 'price:desc', label: 'Price: High to low' },
  { value: 'title:asc', label: 'Title: A to Z' },
  { value: 'title:desc', label: 'Title: Z to A' },
];

export function DiscoveryFilters({
  filters,
  categories,
  priceRangeError,
  hasActiveFilters,
  onChange,
  onReset,
}) {
  const handleField = (event) => {
    const { name, value } = event.target;
    onChange(name, value);
  };

  return (
    <section className="discovery-filters" aria-label="Search and filter batches">
      <div className="filters-grid">
        <div className="filter-field filter-field--wide">
          <label htmlFor="filter-search">Search</label>
          <input
            id="filter-search"
            name="search"
            type="search"
            value={filters.search}
            onChange={handleField}
            placeholder="Search title or description..."
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            name="categoryId"
            value={filters.categoryId}
            onChange={handleField}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-available">Availability</label>
          <select
            id="filter-available"
            name="available"
            value={filters.available}
            onChange={handleField}
          >
            <option value="">All batches</option>
            <option value="true">Available now</option>
            <option value="false">Sold out or expired</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-min-price">Min price (AZN)</label>
          <input
            id="filter-min-price"
            name="minPrice"
            type="number"
            min="0"
            step="0.50"
            value={filters.minPrice}
            onChange={handleField}
            placeholder="0.00"
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-max-price">Max price (AZN)</label>
          <input
            id="filter-max-price"
            name="maxPrice"
            type="number"
            min="0"
            step="0.50"
            value={filters.maxPrice}
            onChange={handleField}
            placeholder="20.00"
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-dietary">Dietary tag</label>
          <input
            id="filter-dietary"
            name="dietaryTag"
            type="text"
            list="dietary-tag-suggestions"
            value={filters.dietaryTag}
            onChange={handleField}
            placeholder="e.g. vegetarian"
          />
          <datalist id="dietary-tag-suggestions">
            {DIETARY_SUGGESTIONS.map((tag) => (
              <option key={tag} value={tag} />
            ))}
          </datalist>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-discount">Min discount</label>
          <select
            id="filter-discount"
            name="minDiscount"
            value={filters.minDiscount}
            onChange={handleField}
          >
            <option value="">Any discount</option>
            <option value="25">25% or more</option>
            <option value="40">40% or more</option>
            <option value="50">50% or more</option>
            <option value="60">60% or more</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-pickup-date">Pickup date</label>
          <input
            id="filter-pickup-date"
            name="pickupDate"
            type="date"
            value={filters.pickupDate}
            onChange={handleField}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-sort">Sort by</label>
          <select
            id="filter-sort"
            name="sort"
            value={filters.sort}
            onChange={handleField}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filters-footer">
        {priceRangeError ? (
          <p className="filters-error" role="alert">
            {priceRangeError}
          </p>
        ) : (
          <span />
        )}

        <button
          type="button"
          className="btn btn--secondary"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          Reset filters
        </button>
      </div>
    </section>
  );
}
