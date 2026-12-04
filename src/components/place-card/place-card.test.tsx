import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import { PlaceCardType } from '../../types/place-card';
import type { PlaceCard } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import PlaceCardComponent from './place-card';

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
