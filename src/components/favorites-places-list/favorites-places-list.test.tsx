import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import { renderWithProviders } from '../../test/render';
import { makeCity, makeOffer } from '../../test/factories';
import FavoritesPlacesList from './favorites-places-list';

describe('FavoritesPlacesList', () => {
  it('groups offers by city', () => {
    const firstCity = faker.address.cityName();
    const secondCity = faker.address.county();
    const offers = [
      makeOffer({ city: makeCity(firstCity) }),
      makeOffer({ city: makeCity(firstCity) }),
      makeOffer({ city: makeCity(secondCity) }),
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
