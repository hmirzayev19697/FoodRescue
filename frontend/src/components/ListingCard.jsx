import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import {
  calculateDiscountPercent,
  formatAzn,
  getUserDisplayName,
} from '../utils/format';
import { FavouriteButton } from './FavouriteButton';

function getAvailabilityBadge(listing) {
  if (listing.expired) {
    return { label: 'Expired', tone: 'muted', unavailable: true };
  }
  if (!listing.requestable || listing.availableQuantity <= 0) {
    return { label: 'Sold out', tone: 'warning', unavailable: true };
  }
  return {
    label: `${listing.availableQuantity} left`,
    tone: 'ok',
    unavailable: false,
  };
}

export function ListingCard({ listing, categoryName, provider }) {
  const attrs = listing.attributes || {};
  const discount = calculateDiscountPercent(attrs.originalPrice, listing.price);
  const status = getAvailabilityBadge(listing);
  const cover = listing.images?.[0];
  const dietaryTags = attrs.dietaryTags || [];
  const allergens = attrs.allergens || [];

  return (
    <article
      className={`discovery-card${status.unavailable ? ' discovery-card--muted' : ''}`}
    >
      {cover && (
        <img
          src={resolveAssetUrl(cover)}
          alt={listing.title}
          className="discovery-card__image"
        />
      )}

      <div className="discovery-card__body">
        <div className="discovery-card__badges">
          <span className={`card-pill card-pill--${status.tone}`}>
            {status.label}
          </span>
          {discount > 0 && (
            <span className="card-pill card-pill--discount">-{discount}%</span>
          )}
          {categoryName && (
            <span className="card-pill card-pill--category">{categoryName}</span>
          )}
        </div>

        <h2 className="discovery-card__title">
          <Link to={`/listings/${listing.id}`}>{listing.title}</Link>
        </h2>

        {provider && (
          <p className="discovery-card__provider">
            By{' '}
            <Link to={`/users/${provider.id}`}>
              {getUserDisplayName(provider)}
            </Link>
          </p>
        )}

        <div className="discovery-card__pricing">
          <strong className="discovery-card__price">
            {formatAzn(listing.price)}
          </strong>
          {attrs.originalPrice > listing.price && (
            <span className="discovery-card__original">
              {formatAzn(attrs.originalPrice)}
            </span>
          )}
        </div>

        {attrs.pickupLocation && (
          <p className="discovery-card__meta">
            <strong>Pickup:</strong> {attrs.pickupLocation}
          </p>
        )}

        {(dietaryTags.length > 0 || allergens.length > 0) && (
          <div className="discovery-card__tags">
            {dietaryTags.map((tag) => (
              <span key={tag} className="tag-chip tag-chip--dietary">
                {tag}
              </span>
            ))}
            {allergens.map((allergen) => (
              <span key={allergen} className="tag-chip tag-chip--allergen">
                Contains {allergen}
              </span>
            ))}
          </div>
        )}

        <div className="discovery-card__actions">
          <Link to={`/listings/${listing.id}`} className="btn btn--primary">
            View details
          </Link>
          <FavouriteButton listingId={listing.id} />
        </div>
      </div>
    </article>
  );
}
