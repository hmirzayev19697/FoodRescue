import { Link, Outlet } from 'react-router-dom';
import { useUser } from '../hooks/useUser';

export function RequireProvider() {
  const { isProvider } = useUser();

  if (!isProvider) {
    return (
      <section className="status-card status-card--warning">
        <h1>Business accounts only</h1>
        <p>
          Switch to a business account in the top bar to manage surplus food
          batches.
        </p>
        <Link to="/" className="btn btn--primary">
          Browse surplus food
        </Link>
      </section>
    );
  }

  return <Outlet />;
}
