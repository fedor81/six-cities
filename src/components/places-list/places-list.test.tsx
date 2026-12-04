import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import { PlaceCardType } from '../../types/place-card';
import type { PlaceCard } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import PlacesList from './places-list';

const makeOffer = (overrides: Partial<PlaceCard> = {}): PlaceCard => ({
  id: faker.datatype.uuid(),
  img: faker.image.imageUrl(),
  cost: faker.datatype.number({ min: 50, max: 500 }),
  title: faker.lorem.words(),
  type: PlaceCardType.Apartment,
  rating: 80,
  isPremium: faker.datatype.boolean(),
  isBookmarked: faker.datatype.boolean(),
  city: {
    name: faker.address.cityName(),
    location: { latitude: faker.datatype.number(), longitude: faker.datatype.number(), zoom: 10 },
  },
  location: { latitude: faker.datatype.number(), longitude: faker.datatype.number(), zoom: 10 },
  ...overrides,
});

describe('PlacesList', () => {
  const offers = [makeOffer(), makeOffer()];

  it('renders every offer in the list', () => {
    renderWithProviders(
      <PlacesList offers={offers} activeOfferId={null} onHover={vi.fn()} />,
    );

    offers.forEach((offer) => {
      expect(screen.getByText(offer.title)).toBeInTheDocument();
    });
  });

  it('marks only the active offer card', () => {
    const { container } = renderWithProviders(
      <PlacesList offers={offers} activeOfferId={offers[1].id} onHover={vi.fn()} />,
    );

    const cards = container.querySelectorAll('article');
    expect(cards[0]).not.toHaveClass('place-card--active');
    expect(cards[1]).toHaveClass('place-card--active');
  });
});
