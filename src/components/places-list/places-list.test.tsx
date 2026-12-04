import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/render';
import { makeOffer } from '../../test/factories';
import PlacesList from './places-list';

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
