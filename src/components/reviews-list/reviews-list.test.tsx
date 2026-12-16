import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders, makeReview } from '../../test';
import ReviewItem from './review-item';
import ReviewList from './review-list';

describe('ReviewItem', () => {
  it('renders author, comment, date and rating', () => {
    const review = makeReview({ rating: 4 });

    const { container } = renderWithProviders(<ReviewItem {...review} />);

    expect(screen.getByText(review.user.name)).toBeInTheDocument();
    expect(screen.getByText(review.comment)).toBeInTheDocument();
    expect(container.querySelector('time')).toHaveAttribute('dateTime', review.date);
    expect(container.querySelector('.reviews__stars span')).toHaveStyle({ width: '80%' });
  });
});

describe('ReviewList', () => {
  it('renders the review count and every review', () => {
    const reviews = [makeReview(), makeReview()];

    renderWithProviders(<ReviewList reviews={reviews} />);

    expect(screen.getByText(String(reviews.length))).toBeInTheDocument();
    reviews.forEach((review) => {
      expect(screen.getByText(review.comment)).toBeInTheDocument();
    });
  });

  it('shows the ten newest reviews, newest first', () => {
    const reviews = Array.from({ length: 12 }, (_, index) => makeReview({
      comment: `review-${index}`,
      date: new Date(2020, 0, index + 1).toISOString(),
    }));

    const { container } = renderWithProviders(<ReviewList reviews={reviews} />);
    const comments = Array.from(container.querySelectorAll('.reviews__text'))
      .map((node) => node.textContent);

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(comments).toHaveLength(10);
    expect(comments[0]).toBe('review-11');
    expect(comments[9]).toBe('review-2');
  });
});
