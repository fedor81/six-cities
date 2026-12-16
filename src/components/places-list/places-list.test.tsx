import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders, makeOffer } from '../../test';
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

  it('forwards hover events from a card to the parent', () => {
    const onHover = vi.fn();
    const { container } = renderWithProviders(
      <PlacesList offers={offers} activeOfferId={null} onHover={onHover} />,
    );
    const card = container.querySelectorAll('article')[1];

    fireEvent.mouseEnter(card);
    expect(onHover).toHaveBeenCalledWith(offers[1].id);

    fireEvent.mouseLeave(card);
    expect(onHover).toHaveBeenLastCalledWith(null);
  });
});
