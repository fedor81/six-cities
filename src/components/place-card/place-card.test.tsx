import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/render';
import { makeOffer } from '../../test/factories';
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

  it('marks the active card', () => {
    const { container } = renderWithProviders(
      <PlaceCardComponent {...makeOffer()} isActive onHover={vi.fn()} />,
    );

    expect(container.querySelector('article')).toHaveClass('place-card--active');
  });
});
