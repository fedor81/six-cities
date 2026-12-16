import { createSelector } from '@reduxjs/toolkit';

import type { City, PlaceCard } from '../types';
import type { RootState } from './index';

export const getAuthorizationStatus = (state: RootState) => state.user.authorizationStatus;
const getUser = (state: RootState) => state.user.user;

export const getCity = (state: RootState): City => state.data.city;
export const getOffers = (state: RootState): PlaceCard[] => state.data.offers;
export const getOffersStatus = (state: RootState) => state.data.offersStatus;
export const getOffersError = (state: RootState) => state.data.offersError;

export const getFavorites = (state: RootState): PlaceCard[] => state.data.favorites;
export const getFavoritesStatus = (state: RootState) => state.data.favoritesStatus;
export const getFavoritesError = (state: RootState) => state.data.favoritesError;

export const getOfferDetails = (state: RootState) => state.data.offerDetails;
export const getNearbyOffers = (state: RootState) => state.data.nearbyOffers;
export const getOfferDetailsNotFound = (state: RootState) => state.data.offerDetailsNotFound;
export const getOfferDetailsError = (state: RootState) => state.data.offerDetailsError;

export const getReviewSubmitStatus = (state: RootState) => state.data.reviewSubmitStatus;
export const getReviewSubmitError = (state: RootState) => state.data.reviewSubmitError;

const getFavoriteCount = createSelector([getFavorites], (favorites) => favorites.length);

export const getHeaderState = createSelector(
  [getAuthorizationStatus, getUser, getFavoriteCount],
  (authorizationStatus, user, favoriteCount) => ({ authorizationStatus, user, favoriteCount })
);

export const getOffersByCityName = (offers: PlaceCard[], cityName: string): PlaceCard[] =>
  offers.filter((offer) => offer.city.name === cityName);

export const groupOffersByCity = (offers: PlaceCard[]): Record<string, PlaceCard[]> => {
  const result: Record<string, PlaceCard[]> = {};

  for (const offer of offers) {
    const cityName = offer.city.name;
    if (!result[cityName]) {
      result[cityName] = [];
    }
    result[cityName].push(offer);
  }

  return result;
};
