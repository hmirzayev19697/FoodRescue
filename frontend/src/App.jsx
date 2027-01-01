import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequireProvider } from './components/RequireProvider';
import { FavouritesProvider } from './context/FavouritesProvider';
import { UserProvider } from './context/UserProvider';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { FavouritesPage } from './pages/FavouritesPage';
import { ListingCreatePage } from './pages/ListingCreatePage';
import { ListingDetailsPage } from './pages/ListingDetailsPage';
import { ListingEditPage } from './pages/ListingEditPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProviderListingsPage } from './pages/ProviderListingsPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { SectionPlaceholderPage } from './pages/SectionPlaceholderPage';
import { TransactionDetailsPage } from './pages/TransactionDetailsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import './App.css';

export function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <FavouritesProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DiscoveryPage />} />
              <Route path="/listings/:id" element={<ListingDetailsPage />} />
              <Route path="/favourites" element={<FavouritesPage />} />
              <Route element={<RequireProvider />}>
                <Route path="/provider/listings" element={<ProviderListingsPage />} />
                <Route path="/provider/listings/new" element={<ListingCreatePage />} />
                <Route path="/provider/listings/:id/edit" element={<ListingEditPage />} />
              </Route>
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/transactions/:id" element={<TransactionDetailsPage />} />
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
