import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { ListingForm } from '../components/ListingForm';
import { PickupWindowForm } from '../components/PickupWindowForm';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import './ProfilePage.css';
import './ProviderListings.css';

function BlockedCard({ title, message }) {
  return (
    <section className="status-card status-card--warning">
      <h1>{title}</h1>
      <p>{message}</p>
      <Link to="/provider/listings" className="btn btn--primary">
        Back to my batches
      </Link>
    </section>
  );
}

function ListingEditor({ id }) {
  const { currentUserId } = useUser();
  const [notice, setNotice] = useState('');

  const loadBatch = useCallback(
    async (signal) => {
      const [listing, availability, categories] = await Promise.all([
        apiRequest(`/listings/${id}`, { signal }),
        apiRequest(`/listings/${id}/availability`, { signal }),
        apiRequest('/categories', { signal }),
      ]);
      return {
        listing: listing.data,
        pickupWindow: availability.data[0] || null,
        categories: categories.data,
      };
    },
    [id],
  );

  const { data, error, refetch } = useAsync(loadBatch);

  if (error?.status === 404) {
    return (
      <BlockedCard title="Batch not found" message={`No batch matches ID "${id}".`} />
    );
  }

  if (error) {
    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load this batch</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading batch...</p>
      </section>
    );
  }

  const { listing, pickupWindow, categories } = data;

  if (listing.providerId !== currentUserId) {
    return (
      <BlockedCard
        title="Not your batch"
        message="Only the business that published this batch can edit it."
      />
    );
  }

  if (listing.status === 'archived') {
    return (
      <BlockedCard
        title="Batch archived"
        message="Archived batches are kept for history and cannot be edited."
      />
    );
  }

  const save = async (path, method, body, message) => {
    setNotice('');
    await apiRequest(path, { method, userId: currentUserId, body });
    setNotice(message);
    refetch();
  };

  const saveListing = (payload) =>
    save(`/listings/${id}`, 'PATCH', payload, 'Batch details saved.');

  const saveWindow = (times) => {
    // FoodRescue requires the window capacity to match the batch quantity.
    const body = { ...times, capacity: listing.quantity, status: 'active' };
    return pickupWindow
      ? save(`/availability/${pickupWindow.id}`, 'PATCH', body, 'Pickup window saved.')
      : save(`/listings/${id}/availability`, 'POST', body, 'Pickup window added.');
  };

  const removeWindow = () =>
    save(
      `/availability/${pickupWindow.id}`,
      'DELETE',
      undefined,
      'Pickup window removed. Customers cannot reserve this batch now.',
    );

  return (
    <section className="page-card">
      <div className="profile-header">
        <div>
          <h1>Edit batch</h1>
          <p className="muted">{listing.title}</p>
        </div>
        <Link to="/provider/listings" className="btn btn--secondary">
          Back to my batches
        </Link>
      </div>

      {notice && (
        <p className="form-alert form-alert--success" role="status">
          {notice}
        </p>
      )}

      <div className="section-heading batch-section">
        <h2>Pickup window</h2>
        <PickupWindowForm
          quantity={listing.quantity}
          pickupWindow={pickupWindow}
          onSave={saveWindow}
          onRemove={removeWindow}
        />
      </div>

      <div className="section-heading batch-section">
        <h2>Batch details</h2>
        <ListingForm
          listing={listing}
          categories={categories}
          submitLabel="Save details"
          onSubmit={saveListing}
        />
      </div>
    </section>
  );
}

export function ListingEditPage() {
  const { id } = useParams();
  return <ListingEditor key={id} id={id} />;
}
