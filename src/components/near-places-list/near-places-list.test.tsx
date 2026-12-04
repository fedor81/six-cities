import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/render';
import { makeOffer } from '../../test/factories';
import NearPlacesList from './near-places-list';

describe('NearPlacesList', () => {
  it('renders a card for every nearby offer', () => {
    const offers = [makeOffer(), makeOffer()];

    renderWithProviders(<NearPlacesList offers={offers} />);

    offers.forEach((offer) => {
      expect(screen.getByText(offer.title)).toBeInTheDocument();
    });
  });
});
