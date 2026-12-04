import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import { PlaceCardType } from '../../types/place-card';
import type { PlaceCard } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import FavoritesPlacesList from './favorites-places-list';

const makeCity = (name: string) => ({
  name,
  location: { latitude: faker.datatype.number(), longitude: faker.datatype.number(), zoom: 10 },
});

const makeOffer = (cityName: string, overrides: Partial<PlaceCard> = {}): PlaceCard => ({
  id: faker.datatype.uuid(),
  img: faker.image.imageUrl(),
  cost: faker.datatype.number({ min: 50, max: 500 }),
  title: faker.lorem.words(),
  type: PlaceCardType.Apartment,
  rating: 80,
  isPremium: faker.datatype.boolean(),
  isBookmarked: true,
  city: makeCity(cityName),
  location: { latitude: faker.datatype.number(), longitude: faker.datatype.number(), zoom: 10 },
  ...overrides,
});

describe('FavoritesPlacesList', () => {
  it('groups offers by city', () => {
    const firstCity = faker.address.cityName();
    const secondCity = faker.address.county();
    const offers = [
      makeOffer(firstCity),
      makeOffer(firstCity),
      makeOffer(secondCity),
    ];

    const { container } = renderWithProviders(<FavoritesPlacesList offers={offers} />);

    expect(screen.getByText(firstCity)).toBeInTheDocument();
    expect(screen.getByText(secondCity)).toBeInTheDocument();
    expect(container.querySelectorAll('.favorites__locations-items')).toHaveLength(2);
    offers.forEach((offer) => {
      expect(screen.getByText(offer.title)).toBeInTheDocument();
    });
  });
});
