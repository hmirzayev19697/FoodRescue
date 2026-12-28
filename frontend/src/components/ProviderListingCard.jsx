import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import {
  calculateDiscountPercent,
  formatAzn,
  formatPickupWindow,
} from '../utils/format';

function getStatusLabel(listing) {
  if (listing.status === 'archived') return { text: 'Archived', tone: 'muted' };
  if (listing.status === 'inactive') return { text: 'Inactive', tone: 'muted' };
  if (listing.expired) return { text: 'Expired', tone: 'warning' };
  if (listing.pickupWindow?.status !== 'active') {
    return { text: 'Needs pickup window', tone: 'warning' };
  }
  if (listing.availableQuantity === 0) return { text: 'Sold out', tone: 'warning' };
  return { text: 'Active', tone: 'ok' };
}

export function ProviderListingCard({
  listing,
  busy,
  error,
  onChangeStatus,
  onArchive,
}) {
  const { originalPrice, dietaryTags, allergens, pickupLocation } =
    listing.attributes;
  const { pickupWindow } = listing;
  const label = getStatusLabel(listing);
  const nextStatus = listing.status === 'active' ? 'inactive' : 'active';

  return (
    <article className="batch-card">
      {listing.images[0] && (
        <img
          src={resolveAssetUrl(listing.images[0])}
          alt=""
          className="batch-card__image"
        />
      )}
      <div className="batch-card__body">
        <div className="batch-card__top">
          <Link to={`/listings/${listing.id}`} className="batch-card__title">
            {listing.title}
          </Link>
          <span className={`batch-status batch-status--${label.tone}`}>
            {label.text}
          </span>
        </div>

        <div className="batch-card__pricing">
          <strong>{formatAzn(listing.price)}</strong>
          <span className="price-original">{formatAzn(originalPrice)}</span>
          <span className="discount-pill">
            -{calculateDiscountPercent(originalPrice, listing.price)}%
          </span>
        </div>

        <dl className="batch-facts">
          <div>
            <dt>Remaining</dt>
            <dd>
              {pickupWindow
                ? `${listing.availableQuantity} of ${listing.quantity}`
                : `${listing.quantity} in batch`}
            </dd>
          </div>
          <div>
            <dt>Pickup</dt>
            <dd>
              {pickupWindow?.status === 'active'
                ? formatPickupWindow(pickupWindow.startAt, pickupWindow.endAt)
                : 'Not set'}
            </dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{pickupLocation}</dd>
          </div>
          <div>
            <dt>Dietary</dt>
            <dd>{dietaryTags.join(', ') || 'None listed'}</dd>
          </div>
          <div>
            <dt>Allergens</dt>
            <dd>{allergens.join(', ') || 'None listed'}</dd>
          </div>
        </dl>

        {error && (
          <p className="form-alert form-alert--error" role="alert">
            {error}
          </p>
        )}

        {listing.status === 'archived' ? (
          <p className="muted batch-card__meta">Kept for history, read only.</p>
        ) : (
          <div className="batch-card__actions">
            <Link
              to={`/provider/listings/${listing.id}/edit`}
              className="btn btn--primary"
            >
              Edit
            </Link>
            <button
              type="button"
              className="btn btn--secondary"
              disabled={busy}
              onClick={() => onChangeStatus(listing, nextStatus)}
            >
              {nextStatus === 'active' ? 'Activate' : 'Deactivate'}
            </button>
            <button
              type="button"
              className="btn btn--danger"
              disabled={busy}
              onClick={() => onArchive(listing)}
            >
              Archive
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
