import { Outlet } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { Navbar } from './Navbar';

export function Layout() {
  const { currentUser, loadingUsers, error, reloadUsers } = useUser();

  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        {loadingUsers && !currentUser ? (
          <section className="status-card" role="status" aria-live="polite">
            <p>Loading FoodRescue accounts...</p>
          </section>
        ) : error && !currentUser ? (
          <section className="status-card status-card--error" role="alert">
            <h2>Unable to load accounts</h2>
            <p>{error.message}</p>
            <button type="button" className="btn btn--primary" onClick={reloadUsers}>
              Retry
            </button>
          </section>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}
