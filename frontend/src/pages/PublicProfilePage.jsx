import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, fetchAllPages, resolveAssetUrl } from '../api/client';
import { FavouriteButton } from '../components/FavouriteButton';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import {
  calculateDiscountPercent,
  formatAzn,
  formatDate,
  isProviderUser,
} from '../utils/format';
import './ProfilePage.css';

function getInitials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function PublicProfilePage() {
  const { id } = useParams();
  const { currentUserId } = useUser();

  const loadProfile = useCallback(
    async (signal) => {
      const userRes = await apiRequest(`/users/${id}`, { signal });
      const profile = userRes.data;
      const listings = isProviderUser(profile)
        ? await fetchAllPages('/listings', {
            params: { providerId: profile.id, status: 'active' },
            signal,
          })
        : [];
      return { profile, listings };
    },
    [id],
  );

  const { data, loading, error, refetch } = useAsync(loadProfile);

  if (loading) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading user profile...</p>
      </section>
    );
  }

  if (error) {
    if (error.status === 404) {
      return (
        <section className="status-card">
          <h1>User not found</h1>
          <p>No account matches ID "{id}".</p>
          <Link to="/" className="btn btn--primary">
            Back to Discover
          </Link>
        </section>
      );
    }

    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load profile</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  const profile = data?.profile;
  const listings = data?.listings || [];
  if (!profile) return null;

  const isOwnProfile = currentUserId === profile.id;
  const provider = isProviderUser(profile);
  const attrs = profile.attributes || {};

  return (
    <div className="profile-page-stack">
      <section className="page-card">
        <div className="profile-header">
          <div className="profile-identity">
            <div className="profile-avatar">
              {profile.avatarUrl ? (
                <img src={resolveAssetUrl(profile.avatarUrl)} alt={profile.name} />
              ) : (
                <span>{getInitials(profile.name)}</span>
              )}
            </div>
            <div>
              <h1>{attrs.businessName || profile.name}</h1>
              <p className="muted">
                {attrs.businessName ? `${profile.name} | ` : ''}
                {profile.id}
                {profile.createdAt ? ` | Joined ${formatDate(profile.createdAt)}` : ''}
              </p>
              <div className="role-badges profile-roles">
                {profile.roles.map((role) => (
                  <span key={role} className={`role-badge role-badge--${role}`}>
                    {role === 'provider' ? 'Provider' : 'Customer'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {isOwnProfile && (
            <Link to="/profile" className="btn btn--primary">
              Edit profile
            </Link>
          )}
        </div>

        {profile.bio && <p className="profile-bio">{profile.bio}</p>}

        <dl className="summary-grid profile-details-grid">
          <div>
            <dt>Location</dt>
            <dd>{profile.location || 'Not listed'}</dd>
          </div>
          {provider && attrs.businessType && (
            <div>
              <dt>Business type</dt>
              <dd>{attrs.businessType}</dd>
            </div>
          )}
          {provider && attrs.businessAddress && (
            <div>
              <dt>Business address</dt>
              <dd>{attrs.businessAddress}</dd>
            </div>
          )}
          {provider && attrs.openingHours && (
            <div>
              <dt>Opening hours</dt>
              <dd>{attrs.openingHours}</dd>
            </div>
          )}
        </dl>
      </section>

      {provider && (
        <section className="page-card">
          <div className="section-heading">
            <h2>Active surplus batches ({listings.length})</h2>
          </div>

          {listings.length === 0 ? (
            <p className="muted">This business has no active surplus batches right now.</p>
          ) : (
            <div className="profile-listings-grid">
              {listings.map((item) => {
                const discount = calculateDiscountPercent(
                  item.attributes?.originalPrice,
                  item.price,
                );
                const cover = item.images?.[0];

                return (
                  <article key={item.id} className="batch-card">
                    {cover && (
                      <img
                        src={resolveAssetUrl(cover)}
                        alt={item.title}
                        className="batch-card__image"
                      />
                    )}
                    <div className="batch-card__body">
                      <div className="batch-card__top">
                        <Link to={`/listings/${item.id}`} className="batch-card__title">
                          {item.title}
                        </Link>
                        {discount > 0 && (
                          <span className="discount-pill">-{discount}%</span>
                        )}
                      </div>

                      <div className="batch-card__pricing">
                        <strong>{formatAzn(item.price)}</strong>
                        {item.attributes?.originalPrice && (
                          <span className="price-original">
                            {formatAzn(item.attributes.originalPrice)}
                          </span>
                        )}
                      </div>

                      <p className="muted batch-card__meta">
                        {item.expired
                          ? 'Expired'
                          : item.availableQuantity > 0
                            ? `${item.availableQuantity} left`
                            : 'Sold out'}
                        {item.attributes?.pickupLocation
                          ? ` | ${item.attributes.pickupLocation}`
                          : ''}
                      </p>

                      <div className="batch-card__actions">
                        <Link to={`/listings/${item.id}`} className="btn btn--primary">
                          View details
                        </Link>
                        <FavouriteButton listingId={item.id} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
