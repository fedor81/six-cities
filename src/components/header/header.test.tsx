import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import { AuthorizationStatus } from '../../const';
import { PlaceCardType } from '../../types/place-card';
import type { PlaceCard } from '../../types/place-card';
import type { AuthInfoResponse } from '../../types/server';
import { renderWithProviders } from '../../test/render';
import { createTestStore, makeRootState } from '../../test/store';
import Header from './header';

const makeAuthInfo = (): AuthInfoResponse => ({
  email: faker.internet.email(),
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
  token: faker.datatype.uuid(),
});

const makeOffer = (isBookmarked: boolean): PlaceCard => ({
  id: faker.datatype.uuid(),
  img: faker.image.imageUrl(),
  cost: faker.datatype.number({ min: 50, max: 500 }),
  title: faker.lorem.words(),
  type: PlaceCardType.Apartment,
  rating: 80,
  isPremium: faker.datatype.boolean(),
  isBookmarked,
  city: {
    name: faker.address.cityName(),
    location: { latitude: faker.datatype.number(), longitude: faker.datatype.number(), zoom: 10 },
  },
  location: { latitude: faker.datatype.number(), longitude: faker.datatype.number(), zoom: 10 },
});

function createHeaderStore(
  status: AuthorizationStatus,
  offers: PlaceCard[] = makeRootState().data.offers,
) {
  return createTestStore({
    preloadedState: makeRootState({
      user: {
        authorizationStatus: status,
        user: status === AuthorizationStatus.Auth ? makeAuthInfo() : null,
      },
      data: { offers },
    }),
  });
}

describe('Header', () => {
  it('shows the sign in link for a guest', () => {
    renderWithProviders(<Header />, {
      store: createHeaderStore(AuthorizationStatus.NoAuth),
    });

    expect(screen.getByText('Sign in')).toBeInTheDocument();
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
  });

  it('shows the user and favorite count when authorized', () => {
    const user = makeAuthInfo();
    const store = createTestStore({
      preloadedState: makeRootState({
        user: { authorizationStatus: AuthorizationStatus.Auth, user },
        data: { offers: [makeOffer(true), makeOffer(true), makeOffer(false)] },
      }),
    });

    renderWithProviders(<Header />, { store });

    expect(screen.getByText(user.email)).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('hides the navigation when requested', () => {
    renderWithProviders(<Header showNavigation={false} />);

    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
  });
});
