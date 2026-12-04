import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';

import { AuthorizationStatus } from '../../const';
import { createTestStore, makeRootState } from '../../test/store';
import type { RootStateOverrides } from '../../test/store';
import { makeAuthInfo, makeServerOfferDetail } from '../../test/factories';
import App from './app';

vi.mock('../map/map', () => ({
  default: () => <div data-testid="map" />,
}));

describe('App routing', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  const renderApp = (path: string, state?: RootStateOverrides) => {
    window.history.pushState({}, '', path);
    const store = createTestStore({
      api,
      preloadedState: makeRootState(state),
    });

    return render(
      <Provider store={store}>
        <App />
      </Provider>,
    );
  };

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
    mockApi.onGet('/offers').reply(200, []);
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('renders the main page at "/"', async () => {
    mockApi.onGet('/login').reply(401);

    renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
  });

  it('renders the login page at "/login"', async () => {
    mockApi.onGet('/login').reply(401);

    renderApp('/login');

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('redirects a guest from "/favorites" to login', async () => {
    mockApi.onGet('/login').reply(401);

    renderApp('/favorites', {
      user: { authorizationStatus: AuthorizationStatus.NoAuth },
    });

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders the favorites page for an authorized user', async () => {
    mockApi.onGet('/login').reply(200, makeAuthInfo());
    mockApi.onGet('/favorite').reply(200, []);

    renderApp('/favorites', {
      user: { authorizationStatus: AuthorizationStatus.Auth, user: makeAuthInfo() },
    });

    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
  });

  it('renders the offer page for "/offer/:id"', async () => {
    const offer = makeServerOfferDetail({ id: 'offer-1' });
    mockApi.onGet('/login').reply(401);
    mockApi.onGet('/offers/offer-1/nearby').reply(200, []);
    mockApi.onGet('/comments/offer-1').reply(200, []);
    mockApi.onGet('/offers/offer-1').reply(200, offer);

    renderApp('/offer/offer-1');

    expect(await screen.findByRole('heading', { name: offer.title })).toBeInTheDocument();
  });

  it('renders the not found page at "/404"', async () => {
    mockApi.onGet('/login').reply(401);

    renderApp('/404');

    expect(
      await screen.findByRole('heading', { name: '404. Page not found' }),
    ).toBeInTheDocument();
  });

  it('renders the not found page for an unknown route', async () => {
    mockApi.onGet('/login').reply(401);

    renderApp('/unknown-route');

    expect(
      await screen.findByRole('heading', { name: '404. Page not found' }),
    ).toBeInTheDocument();
  });
});
