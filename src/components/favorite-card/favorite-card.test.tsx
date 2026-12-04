import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/render';
import { makeOffer } from '../../test/factories';
import FavoriteCard from './favorite-card';

describe('FavoriteCard', () => {
  it('renders the offer details', () => {
    const offer = makeOffer();

    renderWithProviders(<FavoriteCard {...offer} />);

    expect(screen.getByText(offer.title)).toBeInTheDocument();
    expect(screen.getByText(`€${offer.cost}`)).toBeInTheDocument();
    expect(screen.getByAltText('Place image')).toBeInTheDocument();
  });
});
