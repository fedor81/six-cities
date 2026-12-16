import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders, makeOffer } from '../../test';
import PlaceCardComponent from './place-card';

describe('PlaceCard', () => {
  it('renders the offer details', () => {
    const offer = makeOffer({ isPremium: true });

    renderWithProviders(
      <PlaceCardComponent {...offer} isActive={false} onHover={vi.fn()} />,
    );

    expect(screen.getByText(offer.title)).toBeInTheDocument();
    expect(screen.getByText(`€${offer.cost}`)).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('links the title to the offer page', () => {
    const offer = makeOffer();

    renderWithProviders(
      <PlaceCardComponent {...offer} isActive={false} onHover={vi.fn()} />,
    );

    expect(screen.getByRole('link', { name: offer.title })).toHaveAttribute(
      'href',
      `/offer/${offer.id}`,
    );
  });

  it('marks the active card', () => {
    const { container } = renderWithProviders(
      <PlaceCardComponent {...makeOffer()} isActive onHover={vi.fn()} />,
    );

    expect(container.querySelector('article')).toHaveClass('place-card--active');
  });

  it('reports hover enter and leave', () => {
    const offer = makeOffer();
    const onHover = vi.fn();
    const { container } = renderWithProviders(
      <PlaceCardComponent {...offer} isActive={false} onHover={onHover} />,
    );
    const card = container.querySelector('article') as Element;

    fireEvent.mouseEnter(card);
    expect(onHover).toHaveBeenCalledWith(offer.id);

    fireEvent.mouseLeave(card);
    expect(onHover).toHaveBeenLastCalledWith(null);
  });
});
