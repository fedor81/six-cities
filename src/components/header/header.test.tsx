import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { AuthorizationStatus } from '../../const';
import type { PlaceCard } from '../../types';
import { renderWithProviders, createTestStore, makeRootState, makeAuthInfo, makeOffer } from '../../test';
import Header from './header';

function createHeaderStore(
  status: AuthorizationStatus,
  favorites: PlaceCard[] = [],
  api?: AxiosInstance,
) {
  return createTestStore({
    api,
    preloadedState: makeRootState({
      user: {
        authorizationStatus: status,
        user: status === AuthorizationStatus.Auth ? makeAuthInfo() : null,
      },
      data: { favorites },
    }),
  });
}

describe('Header', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    mockApi.restore();
  });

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
        data: { favorites: [makeOffer({ isBookmarked: true }), makeOffer({ isBookmarked: true })] },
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

  it('marks the logo active when requested', () => {
    renderWithProviders(<Header isLogoActive />);

    expect(screen.getByAltText('6 cities logo').closest('a')).toHaveClass(
      'header__logo-link--active',
    );
  });

  it('logs the user out on sign out click', async () => {
    mockApi.onDelete('/logout').reply(204);
    const store = createHeaderStore(AuthorizationStatus.Auth, [makeOffer({ isBookmarked: true })], api);

    renderWithProviders(<Header />, { store });
    await userEvent.click(screen.getByText('Sign out'));

    await waitFor(() => {
      expect(store.getState().user.authorizationStatus).toBe(
        AuthorizationStatus.NoAuth,
      );
    });
    expect(store.getState().user.user).toBeNull();
    expect(store.getState().data.favorites).toEqual([]);
    expect(mockApi.history.delete).toHaveLength(1);
  });
});
