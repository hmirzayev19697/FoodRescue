import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { formatAzn, formatPickupWindow } from '../utils/format';

function parseQuantity(value) {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const num = Number(trimmed);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

function getReasonMessage(result) {
  if (!result || result.available) return '';
  if (result.reason === 'INSUFFICIENT_CAPACITY') {
    return `Only ${result.availableQuantity} package(s) remaining for this batch.`;
  }
  if (result.reason === 'AVAILABILITY_EXPIRED') {
    return 'This pickup window has already ended.';
  }
  if (result.reason === 'LISTING_INACTIVE' || result.reason === 'AVAILABILITY_INACTIVE') {
    return 'This batch is currently unavailable for reservations.';
  }
  return 'Requested quantity is not available right now.';
}

export function ReservationForm({ listing, availability, currentUser, onCreated }) {
  const [quantityInput, setQuantityInput] = useState('1');
  const [pickupNote, setPickupNote] = useState('');
  const [consumerNote, setConsumerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdTxn, setCreatedTxn] = useState(null);

  const quantity = parseQuantity(quantityInput);

  const checkLiveAvailability = useCallback(
    async (signal) => {
      const response = await apiRequest(`/listings/${listing.id}/availability/check`, {
        signal,
        params: {
          availabilityId: availability.id,
          quantity,
        },
      });
      return response.data;
    },
    [listing.id, availability.id, quantity],
  );

  const {
    data: availabilityCheck,
    loading: checking,
    error: checkError,
    refetch: recheckAvailability,
  } = useAsync(checkLiveAvailability, {
    enabled: quantity !== null,
    initialData: null,
  });

  const liveAvailableQty =
    availabilityCheck?.availableQuantity ?? availability.availableQuantity;

  let quantityError = '';
  if (quantity === null) {
    quantityError = 'Enter a whole number of at least 1.';
  } else if (quantity > liveAvailableQty) {
    quantityError = `Maximum available quantity is ${liveAvailableQty}.`;
  }

  const pickupNoteError =
    pickupNote.length > 2000 ? 'Pickup note must be 2000 characters or fewer.' : '';
  const consumerNoteError =
    consumerNote.length > 2000 ? 'Note must be 2000 characters or fewer.' : '';

  const originalPrice = listing.attributes?.originalPrice ?? listing.price;
  const safeQty = quantity ?? 0;
  const totalCost = listing.price * safeQty;
  const totalSavings = Math.max(0, originalPrice - listing.price) * safeQty;

  const isAvailable =
    quantity !== null &&
    !quantityError &&
    !pickupNoteError &&
    !consumerNoteError &&
    !checking &&
    !checkError &&
    availabilityCheck?.available === true;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || !isAvailable || !currentUser) return;

    setSubmitting(true);
    setSubmitError('');

    const trimmedPickupNote = pickupNote.trim();
    const trimmedConsumerNote = consumerNote.trim();

    const body = {
      listingId: listing.id,
      availabilityId: availability.id,
      quantity,
      requestDetails: trimmedPickupNote ? { pickupNote: trimmedPickupNote } : {},
    };
    if (trimmedConsumerNote) {
      body.consumerNote = trimmedConsumerNote;
    }

    try {
      const response = await apiRequest('/transactions', {
        method: 'POST',
        userId: currentUser.id,
        body,
      });
      setCreatedTxn(response.data);
      setQuantityInput('1');
      setPickupNote('');
      setConsumerNote('');
      onCreated();
    } catch (err) {
      setSubmitError(err.message || 'Could not submit reservation request.');
      if (err?.status === 409) {
        recheckAvailability();
        onCreated();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (createdTxn) {
    return (
      <div className="reservation-success" role="status">
        <h3>Reservation request submitted</h3>
        <p>
          Your request for <strong>{createdTxn.quantity}</strong> package(s) is now{' '}
          <strong>{createdTxn.status}</strong>. Waiting for the business to confirm.
        </p>
        <dl className="summary-list">
          <div>
            <dt>Transaction ID</dt>
            <dd>{createdTxn.id}</dd>
          </div>
          <div>
            <dt>Total cost</dt>
            <dd>{formatAzn(createdTxn.totalPrice)}</dd>
          </div>
          <div>
            <dt>Estimated savings</dt>
            <dd>{formatAzn(createdTxn.savings)}</dd>
          </div>
        </dl>
        <div className="reservation-success__actions">
          <Link to={`/transactions/${createdTxn.id}`} className="btn btn--primary">
            View transaction
          </Link>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setCreatedTxn(null)}
          >
            Make another request
          </button>
        </div>
      </div>
    );
  }

  const checkReason = getReasonMessage(availabilityCheck);

  return (
    <form className="reservation-form" onSubmit={handleSubmit} noValidate>
      <h3>Reserve packages</h3>

      {submitError && (
        <p className="details-alert details-alert--error" role="alert">
          {submitError}
        </p>
      )}

      <div className="reservation-field">
        <label htmlFor="reserve-quantity">Number of packages *</label>
        <input
          id="reserve-quantity"
          type="number"
          min="1"
          max={Math.max(1, liveAvailableQty)}
          step="1"
          value={quantityInput}
          onChange={(event) => {
            setQuantityInput(event.target.value);
            setSubmitError('');
          }}
          disabled={submitting}
          required
        />
        {quantityError && <span className="field-error">{quantityError}</span>}
      </div>

      <div className="reservation-check" aria-live="polite">
        {checking ? (
          <span className="muted">Checking live availability...</span>
        ) : checkError ? (
          <span className="field-error">{checkError.message}</span>
        ) : checkReason ? (
          <span className="field-error">{checkReason}</span>
        ) : availabilityCheck?.available ? (
          <span className="check-ok">
            Available ({availabilityCheck.availableQuantity} package(s) left)
          </span>
        ) : null}
      </div>

      <div className="reservation-field">
        <label htmlFor="reserve-pickup-note">Pickup note (optional)</label>
        <input
          id="reserve-pickup-note"
          type="text"
          value={pickupNote}
          onChange={(event) => setPickupNote(event.target.value)}
          placeholder="e.g. Arriving around 18:30"
          maxLength={2000}
          disabled={submitting}
        />
        {pickupNoteError && <span className="field-error">{pickupNoteError}</span>}
      </div>

      <div className="reservation-field">
        <label htmlFor="reserve-consumer-note">Message to business (optional)</label>
        <textarea
          id="reserve-consumer-note"
          rows={2}
          value={consumerNote}
          onChange={(event) => setConsumerNote(event.target.value)}
          placeholder="Any extra note for your reservation"
          maxLength={2000}
          disabled={submitting}
        />
        {consumerNoteError && <span className="field-error">{consumerNoteError}</span>}
      </div>

      <div className="reservation-summary">
        <h4>Reservation summary</h4>
        <dl className="summary-list">
          <div>
            <dt>Batch</dt>
            <dd>{listing.title}</dd>
          </div>
          <div>
            <dt>Pickup window</dt>
            <dd>{formatPickupWindow(availability.startAt, availability.endAt)}</dd>
          </div>
          <div>
            <dt>Pickup location</dt>
            <dd>{listing.attributes?.pickupLocation || 'Not specified'}</dd>
          </div>
          <div>
            <dt>Packages</dt>
            <dd>
              {safeQty} x {formatAzn(listing.price)}
            </dd>
          </div>
          <div>
            <dt>Total cost</dt>
            <dd>
              <strong>{formatAzn(totalCost)}</strong>
            </dd>
          </div>
          <div>
            <dt>Estimated savings</dt>
            <dd className="savings-amount">{formatAzn(totalSavings)}</dd>
          </div>
        </dl>
      </div>

      <button
        type="submit"
        className="btn btn--primary"
        disabled={submitting || !isAvailable}
      >
        {submitting ? 'Submitting request...' : 'Submit reservation request'}
      </button>
    </form>
  );
}
