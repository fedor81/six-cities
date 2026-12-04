import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import type { Review } from '../../types/offer';
import { renderWithProviders } from '../../test/render';
import ReviewItem from './review-item';
import ReviewList from './review-list';

const makeReview = (overrides: Partial<Review> = {}): Review => ({
  id: faker.datatype.uuid(),
  date: faker.date.recent().toISOString(),
  user: {
    name: faker.name.findName(),
    avatarUrl: faker.image.imageUrl(),
    isPro: faker.datatype.boolean(),
  },
  comment: faker.lorem.sentence(),
  rating: 5,
  ...overrides,
});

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
});
