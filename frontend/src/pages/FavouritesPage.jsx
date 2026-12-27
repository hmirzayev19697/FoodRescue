import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, resolveAssetUrl } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { useFavourites } from '../hooks/useFavourites';
import { useUser } from '../hooks/useUser';
import {
  calculateDiscountPercent,
  formatAzn,
  getUserDisplayName,
} from '../utils/format';
import './FavouritesPage.css';

function getListingBadge(listing) {
  if (listing.status === 'archived') {
    return { label: 'Archived', unavailable: true, tone: 'muted' };
  }
  if (listing.status === 'inactive') {
    return { label: 'Inactive', unavailable: true, tone: 'muted' };
  }
  if (listing.expired) {
    return { label: 'Expired', unavailable: true, tone: 'warning' };
  }
  if (listing.availableQuantity <= 0 || !listing.requestable) {
    return { label: 'Sold out', unavailable: true, tone: 'warning' };
  }
  return {
    label: `${listing.availableQuantity} available`,
    unavailable: false,
    tone: 'ok',
  };
}

export function FavouritesPage() {
  const { currentUser, users } = useUser();
  const { favouriteIds, removeFavourite } = useFavourites();

  const usersById = useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users],
  );

  // Fetch each saved ID individually so archived/inactive listings are still surfaced.
  const loadFavourites = useCallback(
    async (signal) => {
      return Promise.all(
        favouriteIds.map(async (id) => {
          try {
            const response = await apiRequest(`/listings/${id}`, { signal });
            return { id, listing: response.data, missing: false };
          } catch (err) {
            if (err?.status === 404) {
              return { id, listing: null, missing: true };
            }
            throw err;
          }
        }),
      );
    },
    [favouriteIds],
  );

  const { data: entries, loading, error, refetch } = useAsync(loadFavourites, {
    enabled: favouriteIds.length > 0,
    initialData: [],
  });

  if (favouriteIds.length === 0) {
    return (
      <section className="page-card">
        <div className="favourites-header">
          <div>
            <h1>Favourites</h1>
            <p className="muted">
              Saved batches for {currentUser?.name || 'your account'}.
            </p>
          </div>
        </div>
        <div className="favourites-empty">
          <p>You have not saved any surplus batches yet.</p>
          <Link to="/" className="btn btn--primary">
            Explore surplus food
          </Link>
        </div>
      </section>
    );
  }

  if (loading && (!entries || entries.length === 0)) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading saved batches...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load favourites</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  const visibleEntries = (entries || []).filter((entry) =>
    favouriteIds.includes(entry.id),
  );

  return (
    <section className="page-card">
      <div className="favourites-header">
        <div>
          <h1>Favourites ({favouriteIds.length})</h1>
          <p className="muted">
            Saved batches for {currentUser?.name || 'your account'}.
          </p>
        </div>
      </div>

      <div className="favourites-grid">
        {visibleEntries.map(({ id, listing, missing }) => {
          if (missing || !listing) {
            return (
              <article key={id} className="fav-card fav-card--unavailable">
                <div className="fav-card__body">
                  <span className="fav-badge fav-badge--muted">Unavailable</span>
                  <h2 className="fav-card__title">Listing removed ({id})</h2>
                  <p className="muted">
                    This saved batch is no longer available in the catalog.
                  </p>
                  <div className="fav-card__actions">
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => removeFavourite(id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          }

          const badge = getListingBadge(listing);
          const discount = calculateDiscountPercent(
            listing.attributes?.originalPrice,
            listing.price,
          );
          const provider = usersById.get(listing.providerId);
          const cover = listing.images?.[0];

          return (
            <article
              key={id}
              className={`fav-card${badge.unavailable ? ' fav-card--unavailable' : ''}`}
            >
              {cover && (
                <img
                  src={resolveAssetUrl(cover)}
                  alt={listing.title}
                  className="fav-card__image"
                />
              )}
              <div className="fav-card__body">
                <div className="fav-card__badges">
                  <span className={`fav-badge fav-badge--${badge.tone}`}>
                    {badge.label}
                  </span>
                  {discount > 0 && (
                    <span className="fav-badge fav-badge--ok">-{discount}%</span>
                  )}
                </div>

                <Link to={`/listings/${listing.id}`} className="fav-card__title">
                  {listing.title}
                </Link>

                {provider && (
                  <p className="fav-card__provider">
                    By{' '}
                    <Link to={`/users/${provider.id}`}>
                      {getUserDisplayName(provider)}
                    </Link>
                  </p>
                )}

                <div className="fav-card__pricing">
                  <strong>{formatAzn(listing.price)}</strong>
                  {listing.attributes?.originalPrice && (
                    <span className="fav-price-original">
                      {formatAzn(listing.attributes.originalPrice)}
                    </span>
                  )}
                </div>

                {listing.attributes?.pickupLocation && (
                  <p className="muted fav-card__meta">
                    {listing.attributes.pickupLocation}
                  </p>
                )}

                {badge.unavailable && (
                  <p className="fav-card__note">
                    This batch cannot be reserved right now.
                  </p>
                )}

                <div className="fav-card__actions">
                  <Link to={`/listings/${listing.id}`} className="btn btn--primary">
                    View details
                  </Link>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => removeFavourite(id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
