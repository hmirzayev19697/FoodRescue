import { Link, useParams } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { getUserDisplayName } from '../utils/format';

export function SectionPlaceholderPage({
  title,
  description,
  requireProvider = false,
}) {
  const { id } = useParams();
  const { currentUser, isProvider } = useUser();

  if (requireProvider && !isProvider) {
    return (
      <section className="status-card status-card--warning">
        <h1>{title}</h1>
        <p>
          This section is only available for business accounts with the provider
          role. Switch to a business account in the top bar to manage surplus
          food batches.
        </p>
        <Link to="/" className="btn btn--primary">
          Browse surplus food
        </Link>
      </section>
    );
  }

  return (
    <section className="page-card">
      <div className="page-card__header">
        <h1>{id ? `${title}: ${id}` : title}</h1>
        <p className="muted">{description}</p>
      </div>

      {currentUser && (
        <div className="account-summary">
          <h2>Active account</h2>
          <dl className="summary-grid">
            <div>
              <dt>Name</dt>
              <dd>{getUserDisplayName(currentUser)}</dd>
            </div>
            <div>
              <dt>Account ID</dt>
              <dd>{currentUser.id}</dd>
            </div>
            <div>
              <dt>Roles</dt>
              <dd>{currentUser.roles.join(', ')}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{currentUser.location || 'Not set'}</dd>
            </div>
            {currentUser.attributes?.businessAddress && (
              <div>
                <dt>Business address</dt>
                <dd>{currentUser.attributes.businessAddress}</dd>
              </div>
            )}
            {currentUser.attributes?.openingHours && (
              <div>
                <dt>Opening hours</dt>
                <dd>{currentUser.attributes.openingHours}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </section>
  );
}
