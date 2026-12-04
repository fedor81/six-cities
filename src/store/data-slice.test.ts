import { describe, expect, it } from 'vitest';
import faker from 'faker';

import { CITIES, DataLoadingStatus } from '../const';
import { PlaceCardType } from '../types/place-card';
import type { City, PlaceCard } from '../types/place-card';
import type { OfferDetail, Review, User } from '../types/offer';
import { makeDataState } from '../test/store';
import { dataReducer, changeCity, fillOffers } from './data-slice';
import {
  changeFavoriteStatusAction,
  fetchFavoritesAction,
  fetchOfferDetailsAction,
  fetchOffersAction,
  submitReviewAction,
} from './api-actions';

const makeCity = (name = faker.address.cityName()): City => ({
  name,
  location: {
    latitude: faker.datatype.number(),
    longitude: faker.datatype.number(),
    zoom: faker.datatype.number({ min: 1, max: 20 }),
  },
});

const makeUser = (): User => ({
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
});

const makeOffer = (overrides: Partial<PlaceCard> = {}): PlaceCard => ({
  id: faker.datatype.uuid(),
  img: faker.image.imageUrl(),
  cost: faker.datatype.number({ min: 50, max: 500 }),
  title: faker.lorem.words(),
  type: PlaceCardType.Apartment,
  rating: 80,
  isPremium: faker.datatype.boolean(),
  isBookmarked: faker.datatype.boolean(),
  city: makeCity(),
  location: makeCity().location,
  ...overrides,
});

const makeReview = (overrides: Partial<Review> = {}): Review => ({
  id: faker.datatype.uuid(),
  date: faker.date.recent().toISOString(),
  user: makeUser(),
  comment: faker.lorem.sentence(),
  rating: 5,
  ...overrides,
});

const makeOfferDetail = (overrides: Partial<OfferDetail> = {}): OfferDetail => ({
  ...makeOffer(),
  description: faker.lorem.sentence(),
  images: [faker.image.imageUrl(), faker.image.imageUrl()],
  goods: [faker.commerce.productName()],
  host: makeUser(),
  bedrooms: faker.datatype.number({ min: 1, max: 5 }),
  maxAdults: faker.datatype.number({ min: 1, max: 5 }),
  reviews: [makeReview()],
  ...overrides,
});

describe('dataReducer', () => {
  it('returns the initial state', () => {
    const state = dataReducer(undefined, { type: '@@INIT' });

    expect(state.city).toBe(CITIES[0]);
    expect(state.offers).toEqual([]);
    expect(state.favorites).toEqual([]);
    expect(state.offerDetails).toEqual({});
    expect(state.offersStatus).toBe(DataLoadingStatus.Idle);
  });

  it('handles changeCity', () => {
    const city = makeCity();

    expect(dataReducer(makeDataState(), changeCity(city)).city).toBe(city);
  });

  it('handles fillOffers', () => {
    const offers = [makeOffer()];

    expect(dataReducer(makeDataState(), fillOffers(offers)).offers).toEqual(offers);
  });

  describe('fetchOffersAction', () => {
    it('sets loading on pending and clears the error', () => {
      const state = dataReducer(
        makeDataState({ offersError: faker.lorem.sentence() }),
        fetchOffersAction.pending('req', undefined),
      );

      expect(state.offersStatus).toBe(DataLoadingStatus.Loading);
      expect(state.offersError).toBeNull();
    });

    it('stores offers on fulfilled', () => {
      const offers = [makeOffer()];
      const state = dataReducer(
        makeDataState(),
        fetchOffersAction.fulfilled(offers, 'req', undefined),
      );

      expect(state.offers).toEqual(offers);
      expect(state.offersStatus).toBe(DataLoadingStatus.Success);
    });

    it('stores the payload error on rejected', () => {
      const error = faker.lorem.sentence();
      const state = dataReducer(
        makeDataState(),
        fetchOffersAction.rejected(null, 'req', undefined, error),
      );

      expect(state.offersStatus).toBe(DataLoadingStatus.Error);
      expect(state.offersError).toBe(error);
    });

    it('falls back to a default error message', () => {
      const state = dataReducer(
        makeDataState(),
        fetchOffersAction.rejected(null, 'req', undefined),
      );

      expect(state.offersError).toBe('Не удалось загрузить предложения.');
    });
  });

  describe('fetchFavoritesAction', () => {
    it('sets loading on pending and clears the error', () => {
      const state = dataReducer(
        makeDataState({ favoritesError: faker.lorem.sentence() }),
        fetchFavoritesAction.pending('req', undefined),
      );

      expect(state.favoritesStatus).toBe(DataLoadingStatus.Loading);
      expect(state.favoritesError).toBeNull();
    });

    it('stores favorites on fulfilled', () => {
      const favorites = [makeOffer({ isBookmarked: true })];
      const state = dataReducer(
        makeDataState(),
        fetchFavoritesAction.fulfilled(favorites, 'req', undefined),
      );

      expect(state.favorites).toEqual(favorites);
      expect(state.favoritesStatus).toBe(DataLoadingStatus.Success);
    });

    it('stores the payload error on rejected', () => {
      const error = faker.lorem.sentence();
      const state = dataReducer(
        makeDataState(),
        fetchFavoritesAction.rejected(null, 'req', undefined, error),
      );

      expect(state.favoritesStatus).toBe(DataLoadingStatus.Error);
      expect(state.favoritesError).toBe(error);
    });
  });

  describe('fetchOfferDetailsAction', () => {
    it('sets loading on pending and clears the error', () => {
      const state = dataReducer(
        makeDataState({ offerDetailsError: faker.lorem.sentence() }),
        fetchOfferDetailsAction.pending('req', 'offer-1'),
      );

      expect(state.offerDetailsStatus).toBe(DataLoadingStatus.Loading);
      expect(state.offerDetailsError).toBeNull();
    });

    it('caches offer details and nearby offers on fulfilled', () => {
      const offer = makeOfferDetail({ id: 'offer-1' });
      const nearbyOffers = [makeOffer()];
      const state = dataReducer(
        makeDataState(),
        fetchOfferDetailsAction.fulfilled({ offer, nearbyOffers }, 'req', 'offer-1'),
      );

      expect(state.offerDetails['offer-1']).toBe(offer);
      expect(state.nearbyOffers['offer-1']).toEqual(nearbyOffers);
      expect(state.offerDetailsStatus).toBe(DataLoadingStatus.Success);
    });

    it('marks a 404 offer as not found on rejected', () => {
      const state = dataReducer(
        makeDataState(),
        fetchOfferDetailsAction.rejected(
          null,
          'req',
          'offer-1',
          { status: 404, message: 'Предложение не найдено.' },
        ),
      );

      expect(state.offerDetailsStatus).toBe(DataLoadingStatus.Error);
      expect(state.offerDetailsError).toBe('Предложение не найдено.');
      expect(state.offerDetailsNotFound['offer-1']).toBe(true);
    });

    it('does not mark offer as not found for other errors', () => {
      const state = dataReducer(
        makeDataState(),
        fetchOfferDetailsAction.rejected(
          null,
          'req',
          'offer-1',
          { status: 500, message: faker.lorem.sentence() },
        ),
      );

      expect(state.offerDetailsNotFound).toEqual({});
    });

    it('falls back to a default error message on rejected', () => {
      const state = dataReducer(
        makeDataState(),
        fetchOfferDetailsAction.rejected(null, 'req', 'offer-1'),
      );

      expect(state.offerDetailsError).toBe('Не удалось загрузить детали предложения.');
    });
  });

  describe('submitReviewAction', () => {
    const arg = { offerId: 'offer-1', data: { comment: 'Nice', rating: 5 } };

    it('sets loading on pending and clears the error', () => {
      const state = dataReducer(
        makeDataState({ reviewSubmitError: faker.lorem.sentence() }),
        submitReviewAction.pending('req', arg),
      );

      expect(state.reviewSubmitStatus).toBe(DataLoadingStatus.Loading);
      expect(state.reviewSubmitError).toBeNull();
    });

    it('prepends the review to the cached offer on fulfilled', () => {
      const existingReview = makeReview({ id: 'review-1' });
      const newReview = makeReview({ id: 'review-2' });
      const offer = makeOfferDetail({ id: 'offer-1', reviews: [existingReview] });
      const state = dataReducer(
        makeDataState({ offerDetails: { 'offer-1': offer } }),
        submitReviewAction.fulfilled(newReview, 'req', arg),
      );

      expect(state.offerDetails['offer-1'].reviews).toEqual([newReview, existingReview]);
      expect(state.reviewSubmitStatus).toBe(DataLoadingStatus.Success);
    });

    it('does nothing when the offer is not cached', () => {
      const newReview = makeReview();
      const state = dataReducer(
        makeDataState(),
        submitReviewAction.fulfilled(newReview, 'req', arg),
      );

      expect(state.offerDetails).toEqual({});
      expect(state.reviewSubmitStatus).toBe(DataLoadingStatus.Success);
    });

    it('stores the payload error on rejected', () => {
      const error = faker.lorem.sentence();
      const state = dataReducer(
        makeDataState(),
        submitReviewAction.rejected(null, 'req', arg, error),
      );

      expect(state.reviewSubmitStatus).toBe(DataLoadingStatus.Error);
      expect(state.reviewSubmitError).toBe(error);
    });
  });

  describe('changeFavoriteStatusAction', () => {
    const arg = { offerId: 'offer-1', isFavorite: true };

    const buildStateWithOffer = (isBookmarked: boolean) => {
      const offer = makeOffer({ id: 'offer-1', isBookmarked });
      const details = makeOfferDetail({ id: 'offer-1', isBookmarked });
      const nearby = [makeOffer({ id: 'offer-1', isBookmarked })];

      return makeDataState({
        offers: [offer],
        offerDetails: { 'offer-1': details },
        nearbyOffers: { 'offer-2': nearby },
        favorites: isBookmarked ? [offer] : [],
      });
    };

    it('updates every cached copy when an offer is bookmarked', () => {
      const updatedOffer = makeOffer({ id: 'offer-1', isBookmarked: true });
      const state = dataReducer(
        buildStateWithOffer(false),
        changeFavoriteStatusAction.fulfilled(updatedOffer, 'req', arg),
      );

      expect(state.offers[0]).toBe(updatedOffer);
      expect(state.offerDetails['offer-1'].isBookmarked).toBe(true);
      expect(state.nearbyOffers['offer-2'][0]).toBe(updatedOffer);
      expect(state.favorites).toEqual([updatedOffer]);
    });

    it('replaces an existing favorite without duplicating it', () => {
      const updatedOffer = makeOffer({ id: 'offer-1', isBookmarked: true });
      const state = dataReducer(
        buildStateWithOffer(true),
        changeFavoriteStatusAction.fulfilled(updatedOffer, 'req', arg),
      );

      expect(state.favorites).toHaveLength(1);
      expect(state.favorites[0]).toBe(updatedOffer);
    });

    it('removes the offer from favorites when unbookmarked', () => {
      const updatedOffer = makeOffer({ id: 'offer-1', isBookmarked: false });
      const state = dataReducer(
        buildStateWithOffer(true),
        changeFavoriteStatusAction.fulfilled(updatedOffer, 'req', {
          offerId: 'offer-1',
          isFavorite: false,
        }),
      );

      expect(state.offerDetails['offer-1'].isBookmarked).toBe(false);
      expect(state.favorites).toEqual([]);
    });
  });
});
