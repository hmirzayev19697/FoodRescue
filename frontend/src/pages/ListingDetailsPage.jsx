import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, fetchAllPages, resolveAssetUrl } from '../api/client';
import { FavouriteButton } from '../components/FavouriteButton';
import { ReservationForm } from '../components/ReservationForm';
import { ReviewList } from '../components/ReviewList';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import {
  calculateDiscountPercent,
  formatAzn,
  formatPickupWindow,
  getUserDisplayName,
} from '../utils/format';
import './ListingDetailsPage.css';

function getStatusInfo(listing, period) {
  if (listing.status === 'archived') {
    return {
      label: 'Archived',
      tone: 'muted',
      blockedReason: 'This batch has been archived and can no longer be reserved.',
    };
  }
  if (listing.status === 'inactive') {
    return {
      label: 'Inactive',
      tone: 'muted',
      blockedReason: 'This batch is currently paused by the business.',
    };
  }
  if (!period || period.status !== 'active') {
    return {
      label: 'No active window',
      tone: 'muted',
      blockedReason: 'This batch does not have an active pickup window yet.',
    };
  }
  if (listing.expired || period.expired) {
    return {
      label: 'Expired',
      tone: 'muted',
      blockedReason: 'The pickup window for this batch has already ended.',
    };
  }
  if (!listing.requestable || period.availableQuantity <= 0) {
    return {
      label: 'Sold out',
      tone: 'warning',
      blockedReason: 'All packages in this batch are currently reserved or collected.',
    };
  }
  return {
    label: `${period.availableQuantity} of ${listing.quantity} left`,
    tone: 'ok',
    blockedReason: '',
  };
}

export function ListingDetailsPage() {
  const { id } = useParams();
  const { currentUser, currentUserId, users } = useUser();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const usersById = useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users],
  );

  const loadDetails = useCallback(
    async (signal) => {
      const listingRes = await apiRequest(`/listings/${id}`, { signal });
      const listing = listingRes.data;

      const [availRes, reviews, categoryRes] = await Promise.all([
        apiRequest(`/listings/${id}/availability`, { signal }),
        fetchAllPages('/reviews', { params: { listingId: id }, signal }),
        apiRequest(`/categories/${listing.categoryId}`, { signal }).catch(() => null),
      ]);

      return {
        listing,
        periods: availRes.data || [],
        reviews,
        category: categoryRes?.data || null,
      };
    },
    [id],
  );

  const { data, loading, error, refetch } = useAsync(loadDetails);

  if (loading && !data) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading batch details...</p>
      </section>
    );
  }

  if (error) {
    if (error.status === 404) {
      return (
        <section className="status-card">
          <h1>Batch not found</h1>
          <p>No surplus batch matches ID "{id}".</p>
          <Link to="/" className="btn btn--primary">
            Back to Discover
          </Link>
        </section>
      );
    }

    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load batch</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  if (!data?.listing) return null;

  const { listing, periods, reviews, category } = data;
  // Each FoodRescue batch has at most one pickup window.
  const period = periods.find((p) => p.status === 'active') || periods[0] || null;
  const attrs = listing.attributes || {};
  const discount = calculateDiscountPercent(attrs.originalPrice, listing.price);
  const perPackageSavings = Math.max(0, (attrs.originalPrice ?? listing.price) - listing.price);
  const statusInfo = getStatusInfo(listing, period);
  const provider = usersById.get(listing.providerId);
  const isOwner = Boolean(currentUserId && currentUserId === listing.providerId);
  const images = listing.images || [];
  const activeImage = images[selectedImageIndex] || images[0] || '';
  const dietaryTags = attrs.dietaryTags || [];
  const allergens = attrs.allergens || [];

  return (
    <div className="details-page">
      <div className="details-breadcrumb">
        <Link to="/">&larr; Back to Discover</Link>
      </div>

      <div className="details-layout">
        <article className="page-card details-main">
          {activeImage && (
            <div className="details-gallery">
              <img
                src={resolveAssetUrl(activeImage)}
                alt={listing.title}
                className="details-hero-image"
              />
              {images.length > 1 && (
                <div className="details-thumbs">
                  {images.map((img, index) => (
                    <button
                      key={img}
                      type="button"
                      className={`details-thumb${index === selectedImageIndex ? ' is-selected' : ''}`}
                      onClick={() => setSelectedImageIndex(index)}
                    >
                      <img src={resolveAssetUrl(img)} alt={`${listing.title} ${index + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="details-badges">
            <span className={`detail-pill detail-pill--${statusInfo.tone}`}>
              {statusInfo.label}
            </span>
            {discount > 0 && (
              <span className="detail-pill detail-pill--ok">-{discount}%</span>
            )}
            {category && (
              <span className="detail-pill detail-pill--category">
                {category.name}
              </span>
            )}
          </div>

          <div className="details-title-row">
            <h1>{listing.title}</h1>
            <div className="details-title-actions">
              <FavouriteButton listingId={listing.id} />
              {isOwner && listing.status !== 'archived' && (
                <Link
                  to={`/provider/listings/${listing.id}/edit`}
                  className="btn btn--secondary"
                >
                  Edit batch
                </Link>
              )}
            </div>
          </div>

          <div className="details-pricing">
            <strong className="details-price">{formatAzn(listing.price)}</strong>
            {attrs.originalPrice > listing.price && (
              <>
                <span className="details-original-price">
                  {formatAzn(attrs.originalPrice)}
                </span>
                <span className="details-savings">
                  Save {formatAzn(perPackageSavings)} per package
                </span>
              </>
            )}
          </div>

          <p className="details-description">{listing.description}</p>

          {(dietaryTags.length > 0 || allergens.length > 0) && (
            <div className="details-tags">
              {dietaryTags.map((tag) => (
                <span key={tag} className="detail-chip detail-chip--dietary">
                  {tag}
                </span>
              ))}
              {allergens.map((allergen) => (
                <span key={allergen} className="detail-chip detail-chip--allergen">
                  Contains {allergen}
                </span>
              ))}
            </div>
          )}

          <dl className="summary-grid details-meta-grid">
            <div>
              <dt>Pickup window</dt>
              <dd>
                {period
                  ? formatPickupWindow(period.startAt, period.endAt)
                  : 'Not scheduled yet'}
              </dd>
            </div>
            <div>
              <dt>Pickup location</dt>
              <dd>{attrs.pickupLocation || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Packages available</dt>
              <dd>
                {period
                  ? `${period.availableQuantity} of ${period.capacity}`
                  : `0 of ${listing.quantity}`}
              </dd>
            </div>
            <div>
              <dt>Business</dt>
              <dd>
                <Link to={`/users/${listing.providerId}`}>
                  {provider ? getUserDisplayName(provider) : listing.providerId}
                </Link>
              </dd>
            </div>
            {provider?.attributes?.businessAddress && (
              <div>
                <dt>Business address</dt>
                <dd>{provider.attributes.businessAddress}</dd>
              </div>
            )}
            {provider?.attributes?.openingHours && (
              <div>
                <dt>Opening hours</dt>
                <dd>{provider.attributes.openingHours}</dd>
              </div>
            )}
          </dl>
        </article>

        <aside className="page-card details-sidebar">
          {!currentUser ? (
            <p className="muted">Select an account to reserve packages.</p>
          ) : isOwner ? (
            <div className="details-notice">
              <h3>Your surplus batch</h3>
              <p>
                You cannot reserve packages from your own batch. Switch to a
                customer account to test reserving it, or manage it in My Batches.
              </p>
              <Link to="/provider/listings" className="btn btn--secondary">
                Go to My Batches
              </Link>
            </div>
          ) : statusInfo.blockedReason ? (
            <div className="details-notice">
              <h3>Reservations closed</h3>
              <p>{statusInfo.blockedReason}</p>
              <Link to="/" className="btn btn--primary">
                Browse other batches
              </Link>
            </div>
          ) : (
            <ReservationForm
              key={`${listing.id}-${currentUserId}`}
              listing={listing}
              availability={period}
              currentUser={currentUser}
              onCreated={refetch}
            />
          )}
        </aside>
      </div>

      <ReviewList reviews={reviews} usersById={usersById} />
    </div>
  );
}
