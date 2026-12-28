import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, fetchAllPages } from '../api/client';
import { ProviderListingCard } from '../components/ProviderListingCard';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import './ProfilePage.css';
import './ProviderListings.css';

const STATUSES = ['active', 'inactive', 'archived'];

function ProviderListings({ providerId }) {
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState(null);

  // The API returns only active listings unless a status is given, so ask for each one.
  const loadListings = useCallback(
    async (signal) => {
      const groups = await Promise.all(
        STATUSES.map((status) =>
          fetchAllPages('/listings', { params: { providerId, status }, signal }),
        ),
      );
      return Promise.all(
        groups.flat().map(async (listing) => {
          const response = await apiRequest(
            `/listings/${listing.id}/availability`,
            { signal },
          );
          return { ...listing, pickupWindow: response.data[0] || null };
        }),
      );
    },
    [providerId],
  );

  const { data: listings, loading, error, refetch } = useAsync(loadListings);

  const runAction = async (listing, options) => {
    setBusyId(listing.id);
    setActionError(null);
    try {
      await apiRequest(`/listings/${listing.id}`, {
        ...options,
        userId: providerId,
      });
      refetch();
    } catch (err) {
      setActionError({ id: listing.id, message: err.message });
    } finally {
      setBusyId('');
    }
  };

  const changeStatus = (listing, status) =>
    runAction(listing, { method: 'PATCH', body: { status } });

  const archiveListing = (listing) => {
    if (window.confirm('Archive this batch? This cannot be undone.')) {
      runAction(listing, { method: 'DELETE' });
    }
  };

  if (error) {
    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load your batches</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  if (loading && !listings) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading your batches...</p>
      </section>
    );
  }

  return (
    <section className="page-card">
      <div className="profile-header">
        <div>
          <h1>My Surplus Batches</h1>
          <p className="muted">Manage your food batches and pickup windows.</p>
        </div>
        <Link to="/provider/listings/new" className="btn btn--primary">
          New batch
        </Link>
      </div>

      {!listings?.length ? (
        <p className="muted">You have no batches yet.</p>
      ) : (
        <div className="profile-listings-grid">
          {listings.map((listing) => (
            <ProviderListingCard
              key={listing.id}
              listing={listing}
              busy={busyId === listing.id}
              error={actionError?.id === listing.id ? actionError.message : ''}
              onChangeStatus={changeStatus}
              onArchive={archiveListing}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function ProviderListingsPage() {
  const { currentUserId } = useUser();

  // Remount on account switch so one provider never sees another's batches.
  return <ProviderListings key={currentUserId} providerId={currentUserId} />;
}
