import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { ListingForm } from '../components/ListingForm';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';

export function ListingCreatePage() {
  const { currentUser, currentUserId } = useUser();
  const navigate = useNavigate();

  const loadCategories = useCallback(async (signal) => {
    const response = await apiRequest('/categories', { signal });
    return response.data;
  }, []);

  const { data: categories, error, refetch } = useAsync(loadCategories);

  const createListing = async (payload) => {
    const response = await apiRequest('/listings', {
      method: 'POST',
      userId: currentUserId,
      body: payload,
    });
    navigate(`/provider/listings/${response.data.id}/edit`);
  };

  if (error) {
    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load categories</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  if (!categories) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading form...</p>
      </section>
    );
  }

  return (
    <section className="page-card">
      <div className="profile-header">
        <div>
          <h1>New batch</h1>
          <p className="muted">You will add the pickup window in the next step.</p>
        </div>
        <Link to="/provider/listings" className="btn btn--secondary">
          Back to my batches
        </Link>
      </div>

      <ListingForm
        key={currentUserId}
        categories={categories}
        defaultLocation={currentUser?.attributes?.businessAddress}
        submitLabel="Create batch"
        onSubmit={createListing}
      />
    </section>
  );
}
