import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { AuthorizationStatus } from '../../const';
import type { PlaceCard } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import { createTestStore, makeRootState } from '../../test/store';
import { makeAuthInfo, makeOffer } from '../../test/factories';
import Header from './header';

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
        data: { offers: [makeOffer({ isBookmarked: true }), makeOffer({ isBookmarked: true }), makeOffer({ isBookmarked: false })] },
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
