import { useMemo } from 'react';

import ReviewItem from './review-item';
import type { Review } from '../../types';

const MAX_REVIEWS = 10;

type ReviewListProps = {
  reviews: Review[];
};

function ReviewList({ reviews }: ReviewListProps): JSX.Element {
  const visibleReviews = useMemo(
    () => [...reviews]
      .sort((first, second) => new Date(second.date).getTime() - new Date(first.date).getTime())
      .slice(0, MAX_REVIEWS),
    [reviews],
  );

  return (
    <section className="offer__reviews reviews">
      <h2 className="reviews__title">
        Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {visibleReviews.map((review) => (
          <ReviewItem key={review.id} {...review} />
        ))}
      </ul>
    </section>
  );
}

export default ReviewList;
