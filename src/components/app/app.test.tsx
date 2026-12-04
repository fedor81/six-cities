import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import faker from 'faker';

import { AuthorizationStatus } from '../../const';
import type { City } from '../../types/place-card';
import type { AuthInfoResponse, OfferDetailResponse } from '../../types/server';
import { createTestStore, makeRootState } from '../../test/store';
import type { RootStateOverrides } from '../../test/store';
import App from './app';

vi.mock('../map/map', () => ({
  default: () => <div data-testid="map" />,
}));

const makeCity = (): City => ({
  name: faker.address.cityName(),
  location: {
    latitude: faker.datatype.number(),
    longitude: faker.datatype.number(),
    zoom: faker.datatype.number({ min: 1, max: 20 }),
  },
});

const makeAuthInfo = (): AuthInfoResponse => ({
  email: faker.internet.email(),
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
  token: faker.datatype.uuid(),
});

const makeServerOfferDetail = (
  overrides: Partial<OfferDetailResponse> = {},
): OfferDetailResponse => ({
  id: faker.datatype.uuid(),
  title: faker.lorem.words(),
  type: 'apartment',
  price: faker.datatype.number({ min: 50, max: 500 }),
  city: makeCity(),
  location: makeCity().location,
  isFavorite: faker.datatype.boolean(),
  isPremium: faker.datatype.boolean(),
  rating: faker.datatype.number({ min: 0, max: 5 }),
  description: faker.lorem.sentence(),
  images: [faker.image.imageUrl()],
  goods: [faker.commerce.productName()],
  host: {
    name: faker.name.findName(),
    avatarUrl: faker.image.imageUrl(),
    isPro: faker.datatype.boolean(),
  },
  bedrooms: faker.datatype.number({ min: 1, max: 5 }),
  maxAdults: faker.datatype.number({ min: 1, max: 5 }),
  ...overrides,
});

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
