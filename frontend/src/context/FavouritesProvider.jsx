import { useCallback, useMemo } from 'react';
import { useUser } from '../hooks/useUser';
import { useUserStorage } from '../hooks/useUserStorage';
import { FavouritesContext } from './favouritesContext';

const EMPTY_FAVOURITES = [];

export function FavouritesProvider({ children }) {
  const { currentUserId } = useUser();
  const [storedIds, setStoredIds] = useUserStorage(
    currentUserId,
    'favourites',
    EMPTY_FAVOURITES,
  );

  const favouriteIds = useMemo(() => {
    if (!Array.isArray(storedIds)) return EMPTY_FAVOURITES;
    return [...new Set(storedIds.filter((id) => typeof id === 'string' && id))];
  }, [storedIds]);

  const isFavourite = useCallback(
    (listingId) => favouriteIds.includes(listingId),
    [favouriteIds],
  );

  const toggleFavourite = useCallback(
    (listingId) => {
      if (!listingId) return;
      setStoredIds((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        if (list.includes(listingId)) {
          return list.filter((id) => id !== listingId);
        }
        return [...list, listingId];
      });
    },
    [setStoredIds],
  );

  const removeFavourite = useCallback(
    (listingId) => {
      setStoredIds((prev) =>
        Array.isArray(prev) ? prev.filter((id) => id !== listingId) : [],
      );
    },
    [setStoredIds],
  );

  const value = useMemo(
    () => ({
      favouriteIds,
      isFavourite,
      toggleFavourite,
      removeFavourite,
    }),
    [favouriteIds, isFavourite, toggleFavourite, removeFavourite],
  );

  return (
    <FavouritesContext.Provider value={value}>
      {children}
    </FavouritesContext.Provider>
  );
}
