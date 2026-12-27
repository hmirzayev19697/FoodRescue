import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { FavouritesProvider } from './context/FavouritesProvider';
import { UserProvider } from './context/UserProvider';
import { FavouritesPage } from './pages/FavouritesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { SectionPlaceholderPage } from './pages/SectionPlaceholderPage';
import './App.css';

export function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <FavouritesProvider>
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
              <Route path="/favourites" element={<FavouritesPage />} />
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
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/users/:id" element={<PublicProfilePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </FavouritesProvider>
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
