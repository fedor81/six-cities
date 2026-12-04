import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import { PlaceCardType } from '../../types/place-card';
import type { PlaceCard } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import NearPlacesList from './near-places-list';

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

describe('NearPlacesList', () => {
  it('renders a card for every nearby offer', () => {
    const offers = [makeOffer(), makeOffer()];

    renderWithProviders(<NearPlacesList offers={offers} />);

    offers.forEach((offer) => {
      expect(screen.getByText(offer.title)).toBeInTheDocument();
    });
  });
});
