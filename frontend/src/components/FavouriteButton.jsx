import { useFavourites } from '../hooks/useFavourites';
import './FavouriteButton.css';

export function FavouriteButton({ listingId }) {
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(listingId);

  return (
    <button
      type="button"
      className={`btn ${saved ? 'btn--saved' : 'btn--secondary'}`}
      aria-pressed={saved}
      onClick={(event) => {
        event.stopPropagation();
        toggleFavourite(listingId);
      }}
    >
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}
