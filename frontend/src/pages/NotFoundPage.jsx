import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="status-card">
      <h1>Page not found</h1>
      <p>The page you requested does not exist or may have moved.</p>
      <Link to="/" className="btn btn--primary">
        Back to Discover
      </Link>
    </section>
  );
}
