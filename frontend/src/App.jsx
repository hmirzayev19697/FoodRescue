import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { UserProvider } from './context/UserProvider';
import { NotFoundPage } from './pages/NotFoundPage';
import { SectionPlaceholderPage } from './pages/SectionPlaceholderPage';
import './App.css';

export function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route
              index
              element={
                <SectionPlaceholderPage
                  title="Discover Surplus Food"
                  description="Browse discounted food batches, filter by dietary tags, discount, and pickup date."
                />
              }
            />
            <Route
              path="/listings/:id"
              element={
                <SectionPlaceholderPage
                  title="Batch Details"
                  description="View batch details, pickup window, reviews, and reserve packages."
                />
              }
            />
            <Route
              path="/favourites"
              element={
                <SectionPlaceholderPage
                  title="Favourites"
                  description="Saved surplus batches stored separately per user."
                />
              }
            />
            <Route
              path="/provider/listings"
              element={
                <SectionPlaceholderPage
                  title="My Surplus Batches"
                  description="Create and manage food batches and pickup windows."
                  requireProvider
                />
              }
            />
            <Route
              path="/transactions"
              element={
                <SectionPlaceholderPage
                  title="Transactions"
                  description="Track incoming and outgoing reservations and pickup statuses."
                />
              }
            />
            <Route
              path="/transactions/:id"
              element={
                <SectionPlaceholderPage
                  title="Transaction Details"
                  description="Inspect status history and perform permitted lifecycle actions."
                />
              }
            />
            <Route
              path="/pickup-planner"
              element={
                <SectionPlaceholderPage
                  title="Pickup Planner"
                  description="Plan collection times for confirmed and ready reservations."
                />
              }
            />
            <Route
              path="/dashboard"
              element={
                <SectionPlaceholderPage
                  title="Dashboard"
                  description="Summary statistics, pending actions, and collection history."
                />
              }
            />
            <Route
              path="/profile"
              element={
                <SectionPlaceholderPage
                  title="My Profile"
                  description="View and update your account details."
                />
              }
            />
            <Route
              path="/users/:id"
              element={
                <SectionPlaceholderPage
                  title="User Profile"
                  description="Public profile details and listings."
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
