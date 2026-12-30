import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';

export function ReviewList({ reviews, usersById }) {
  const count = reviews.length;
  const average =
    count > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / count).toFixed(1)
      : null;

  return (
    <section className="page-card reviews-section">
      <div className="reviews-header">
        <h2>Reviews</h2>
        {count > 0 ? (
          <p className="reviews-rating">
            <strong>{average} / 5</strong> ({count} {count === 1 ? 'review' : 'reviews'})
          </p>
        ) : (
          <p className="muted">No reviews yet</p>
        )}
      </div>

      {count === 0 ? (
        <p className="muted">
          Reviews from customers who collected this batch will appear here.
        </p>
      ) : (
        <ul className="reviews-list">
          {reviews.map((review) => {
            const author = usersById.get(review.authorId);
            return (
              <li key={review.id} className="review-item">
                <div className="review-item__top">
                  <span className="review-score">{review.rating} / 5</span>
                  <span className="review-meta">
                    <Link to={`/users/${review.authorId}`}>
                      {author?.name || review.authorId}
                    </Link>{' '}
                    | {formatDate(review.createdAt)}
                  </span>
                </div>
                {review.comment && (
                  <p className="review-item__comment">{review.comment}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
