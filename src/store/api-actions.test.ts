import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import faker from 'faker';

vi.mock('../api', () => ({
  saveToken: vi.fn(),
  dropToken: vi.fn(),
  createAPI: vi.fn(),
}));

import type { City } from '../types/place-card';
import type {
  AuthInfoResponse,
  OfferDetailResponse,
  OfferPreviewResponse,
  ReviewResponse,
  UserResponse,
} from '../types/server';
import { adaptOfferDetailToClient, adaptOfferToClient, adaptReviewToClient } from '../utils/adapters';
import { createTestStore } from '../test/store';
import {
  changeFavoriteStatusAction,
  checkAuth,
  fetchFavoritesAction,
  fetchOfferDetailsAction,
  fetchOffersAction,
  login,
  logout,
  submitReviewAction,
} from './api-actions';

const makeCity = (): City => ({
  name: faker.address.cityName(),
  location: {
    latitude: faker.datatype.number(),
    longitude: faker.datatype.number(),
    zoom: faker.datatype.number({ min: 1, max: 20 }),
  },
});

const makeServerUser = (): UserResponse => ({
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
});

const makeServerOffer = (
  overrides: Partial<OfferPreviewResponse> = {},
): OfferPreviewResponse => ({
  id: faker.datatype.uuid(),
  title: faker.lorem.words(),
  type: 'apartment',
  price: faker.datatype.number({ min: 50, max: 500 }),
  city: makeCity(),
  location: makeCity().location,
  isFavorite: faker.datatype.boolean(),
  isPremium: faker.datatype.boolean(),
  rating: faker.datatype.number({ min: 0, max: 5 }),
  previewImage: faker.image.imageUrl(),
  ...overrides,
});

const makeServerReview = (
  overrides: Partial<ReviewResponse> = {},
): ReviewResponse => ({
  id: faker.datatype.uuid(),
  date: faker.date.recent().toISOString(),
  user: makeServerUser(),
  comment: faker.lorem.sentence(),
  rating: faker.datatype.number({ min: 1, max: 5 }),
  ...overrides,
});

const makeServerOfferDetail = (
  overrides: Partial<OfferDetailResponse> = {},
): OfferDetailResponse => ({
  ...makeServerOffer(),
  description: faker.lorem.sentence(),
  images: [faker.image.imageUrl()],
  goods: [faker.commerce.productName()],
  host: makeServerUser(),
  bedrooms: faker.datatype.number({ min: 1, max: 5 }),
  maxAdults: faker.datatype.number({ min: 1, max: 5 }),
  ...overrides,
});

const makeAuthInfo = (): AuthInfoResponse => ({
  email: faker.internet.email(),
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
  token: faker.datatype.uuid(),
});

describe('api actions', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
    store = createTestStore({ api });
  });

  afterEach(() => {
    mockApi.restore();
  });

  describe('fetchOffersAction', () => {
    it('loads and adapts offers', async () => {
      const serverOffer = makeServerOffer();
      mockApi.onGet('/offers').reply(200, [serverOffer]);

      const result = await store.dispatch(fetchOffersAction());

      expect(result.type).toBe(fetchOffersAction.fulfilled.type);
      expect(store.getState().data.offers).toEqual([adaptOfferToClient(serverOffer)]);
    });

    it('rejects with a friendly message on network error', async () => {
      mockApi.onGet('/offers').networkError();

      const result = await store.dispatch(fetchOffersAction());

      expect(result.type).toBe(fetchOffersAction.rejected.type);
      expect(store.getState().data.offersError).toBe(
        'Не удалось загрузить предложения. Проверьте подключение и попробуйте ещё раз.',
      );
    });
  });

  describe('fetchFavoritesAction', () => {
    it('loads and adapts favorites', async () => {
      const serverOffer = makeServerOffer({ id: 'favorite-1', isFavorite: true });
      mockApi.onGet('/favorite').reply(200, [serverOffer]);

      const result = await store.dispatch(fetchFavoritesAction());

      expect(result.type).toBe(fetchFavoritesAction.fulfilled.type);
      expect(store.getState().data.favorites).toEqual([adaptOfferToClient(serverOffer)]);
    });

    it('rejects with a friendly message on network error', async () => {
      mockApi.onGet('/favorite').networkError();

      const result = await store.dispatch(fetchFavoritesAction());

      expect(result.type).toBe(fetchFavoritesAction.rejected.type);
      expect(store.getState().data.favoritesError).toBe(
        'Не удалось загрузить избранные предложения. Попробуйте ещё раз.',
      );
    });
  });

  describe('fetchOfferDetailsAction', () => {
    it('merges details and keeps up to three nearby offers', async () => {
      const serverOffer = makeServerOfferDetail({ id: 'offer-1' });
      const serverReviews = [makeServerReview()];
      const serverNearby = [
        makeServerOffer(),
        makeServerOffer(),
        makeServerOffer(),
        makeServerOffer(),
      ];
      mockApi.onGet('/offers/offer-1/nearby').reply(200, serverNearby);
      mockApi.onGet('/comments/offer-1').reply(200, serverReviews);
      mockApi.onGet('/offers/offer-1').reply(200, serverOffer);

      const result = await store.dispatch(fetchOfferDetailsAction('offer-1'));

      expect(result.type).toBe(fetchOfferDetailsAction.fulfilled.type);
      expect(store.getState().data.offerDetails['offer-1']).toEqual(
        adaptOfferDetailToClient(serverOffer, serverReviews),
      );
      expect(store.getState().data.nearbyOffers['offer-1']).toHaveLength(3);
    });

    it('rejects with a not found status on 404', async () => {
      mockApi.onGet('/offers/offer-1/nearby').reply(500);
      mockApi.onGet('/comments/offer-1').reply(500);
      mockApi.onGet('/offers/offer-1').reply(404);

      const result = await store.dispatch(fetchOfferDetailsAction('offer-1'));

      expect(result.type).toBe(fetchOfferDetailsAction.rejected.type);
      expect(result.payload).toEqual({ status: 404, message: 'Предложение не найдено.' });
    });

    it('rejects with a generic message on other errors', async () => {
      mockApi.onGet('/offers/offer-1/nearby').reply(500);
      mockApi.onGet('/comments/offer-1').reply(500);
      mockApi.onGet('/offers/offer-1').reply(500);

      const result = await store.dispatch(fetchOfferDetailsAction('offer-1'));

      expect(result.payload).toEqual({
        status: 500,
        message: 'Не удалось загрузить детали предложения.',
      });
    });
  });

  describe('submitReviewAction', () => {
    const arg = { offerId: 'offer-1', data: { comment: faker.lorem.sentence(), rating: 5 } };

    it('adapts and returns the created review', async () => {
      const serverReview = makeServerReview({ id: 'review-2' });
      mockApi.onPost('/comments/offer-1').reply(200, serverReview);

      const result = await store.dispatch(submitReviewAction(arg));

      expect(result.type).toBe(submitReviewAction.fulfilled.type);
      expect(result.payload).toEqual(adaptReviewToClient(serverReview));
    });

    it('rejects with a friendly message on error', async () => {
      mockApi.onPost('/comments/offer-1').reply(500);

      const result = await store.dispatch(submitReviewAction(arg));

      expect(result.type).toBe(submitReviewAction.rejected.type);
      expect(result.payload).toBe(
        'Не удалось отправить комментарий. Попробуйте ещё раз.',
      );
    });
  });

  describe('changeFavoriteStatusAction', () => {
    it('posts when adding to favorites', async () => {
      const serverOffer = makeServerOffer({ id: 'offer-1', isFavorite: true });
      mockApi.onPost('/favorite/offer-1').reply(200, serverOffer);

      const result = await store.dispatch(
        changeFavoriteStatusAction({ offerId: 'offer-1', isFavorite: true }),
      );

      expect(mockApi.history.post).toHaveLength(1);
      expect(result.payload).toEqual(adaptOfferToClient(serverOffer));
    });

    it('deletes when removing from favorites', async () => {
      const serverOffer = makeServerOffer({ id: 'offer-1', isFavorite: false });
      mockApi.onDelete('/favorite/offer-1').reply(200, serverOffer);

      const result = await store.dispatch(
        changeFavoriteStatusAction({ offerId: 'offer-1', isFavorite: false }),
      );

      expect(mockApi.history.delete).toHaveLength(1);
      expect(result.payload).toEqual(adaptOfferToClient(serverOffer));
    });

    it('rejects with a friendly message on error', async () => {
      mockApi.onPost('/favorite/offer-1').reply(500);

      const result = await store.dispatch(
        changeFavoriteStatusAction({ offerId: 'offer-1', isFavorite: true }),
      );

      expect(result.type).toBe(changeFavoriteStatusAction.rejected.type);
      expect(result.payload).toBe(
        'Не удалось обновить избранное. Попробуйте ещё раз.',
      );
    });
  });

  describe('checkAuth', () => {
    it('returns the authorized user', async () => {
      const user = makeAuthInfo();
      mockApi.onGet('/login').reply(200, user);

      const result = await store.dispatch(checkAuth());

      expect(result.type).toBe(checkAuth.fulfilled.type);
      expect(result.payload).toEqual(user);
    });

    it('rejects with a session expired message on 401', async () => {
      mockApi.onGet('/login').reply(401);

      const result = await store.dispatch(checkAuth());

      expect(result.type).toBe(checkAuth.rejected.type);
      expect(result.payload).toBe('Сессия истекла');
    });

    it('does not use rejectWithValue for unexpected errors', async () => {
      mockApi.onGet('/login').reply(500);

      const result = await store.dispatch(checkAuth());

      expect(result.type).toBe(checkAuth.rejected.type);
      expect(result).toMatchObject({ meta: { rejectedWithValue: false } });
    });
  });

  describe('login', () => {
    const credentials = { email: faker.internet.email(), password: faker.internet.password() };

    it('returns the authorized user', async () => {
      const user = makeAuthInfo();
      mockApi.onPost('/login').reply(200, user);

      const result = await store.dispatch(login(credentials));

      expect(result.type).toBe(login.fulfilled.type);
      expect(result.payload).toEqual(user);
    });

    it('rejects with invalid credentials message on 401', async () => {
      mockApi.onPost('/login').reply(401);

      const result = await store.dispatch(login(credentials));

      expect(result.type).toBe(login.rejected.type);
      expect(result.payload).toBe('Неверные учётные данные');
    });

    it('does not use rejectWithValue for unexpected errors', async () => {
      mockApi.onPost('/login').reply(500);

      const result = await store.dispatch(login(credentials));

      expect(result).toMatchObject({ meta: { rejectedWithValue: false } });
    });
  });

  describe('logout', () => {
    it('calls the logout endpoint', async () => {
      mockApi.onDelete('/logout').reply(204);

      const result = await store.dispatch(logout());

      expect(result.type).toBe(logout.fulfilled.type);
      expect(mockApi.history.delete).toHaveLength(1);
    });

    it('still fulfills when the server is unavailable', async () => {
      mockApi.onDelete('/logout').reply(500);

      const result = await store.dispatch(logout());

      expect(result.type).toBe(logout.fulfilled.type);
    });
  });
});
