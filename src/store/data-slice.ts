import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { StatusCodes } from 'http-status-codes';

import { CITIES, DataLoadingStatus, ERROR_MESSAGES } from '../const';
import type { OfferDetail, City, PlaceCard } from '../types';
import {
  changeFavoriteStatusAction,
  fetchFavoritesAction,
  fetchOfferDetailsAction,
  fetchOffersAction,
  logout,
  submitReviewAction,
} from './api-actions';

export type DataState = {
  city: City;
  offers: PlaceCard[];
  offersStatus: DataLoadingStatus;
  offersError: string | null;
  favorites: PlaceCard[];
  favoritesStatus: DataLoadingStatus;
  favoritesError: string | null;
  offerDetails: Record<string, OfferDetail>;
  nearbyOffers: Record<string, PlaceCard[]>;
  offerDetailsNotFound: Record<string, boolean>;
  offerDetailsStatus: DataLoadingStatus;
  offerDetailsError: string | null;
  reviewSubmitStatus: DataLoadingStatus;
  reviewSubmitError: string | null;
};

const INITIAL_STATE: DataState = {
  city: CITIES[0],
  offers: [],
  offersStatus: DataLoadingStatus.Idle,
  offersError: null,
  favorites: [],
  favoritesStatus: DataLoadingStatus.Idle,
  favoritesError: null,
  offerDetails: {},
  nearbyOffers: {},
  offerDetailsNotFound: {},
  offerDetailsStatus: DataLoadingStatus.Idle,
  offerDetailsError: null,
  reviewSubmitStatus: DataLoadingStatus.Idle,
  reviewSubmitError: null,
};

const dataSlice = createSlice({
  name: 'data',
  initialState: INITIAL_STATE,
  reducers: {
    city(state, action: PayloadAction<City>) {
      state.city = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOffersAction.pending, (state) => {
        state.offersStatus = DataLoadingStatus.Loading;
        state.offersError = null;
      })
      .addCase(fetchOffersAction.fulfilled, (state, action) => {
        state.offers = action.payload;
        state.offersStatus = DataLoadingStatus.Success;
      })
      .addCase(fetchOffersAction.rejected, (state, action) => {
        state.offersStatus = DataLoadingStatus.Error;
        state.offersError = action.payload ?? ERROR_MESSAGES.offersLoad;
      })
      .addCase(fetchFavoritesAction.pending, (state) => {
        state.favoritesStatus = DataLoadingStatus.Loading;
        state.favoritesError = null;
      })
      .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
        state.favorites = action.payload;
        state.favoritesStatus = DataLoadingStatus.Success;
      })
      .addCase(fetchFavoritesAction.rejected, (state, action) => {
        state.favoritesStatus = DataLoadingStatus.Error;
        state.favoritesError = action.payload ?? ERROR_MESSAGES.favoritesLoad;
      })
      .addCase(fetchOfferDetailsAction.pending, (state) => {
        state.offerDetailsStatus = DataLoadingStatus.Loading;
        state.offerDetailsError = null;
      })
      .addCase(fetchOfferDetailsAction.fulfilled, (state, action) => {
        state.offerDetails[action.payload.offer.id] = action.payload.offer;
        state.nearbyOffers[action.payload.offer.id] = action.payload.nearbyOffers;
        state.offerDetailsStatus = DataLoadingStatus.Success;
      })
      .addCase(fetchOfferDetailsAction.rejected, (state, action) => {
        state.offerDetailsStatus = DataLoadingStatus.Error;
        state.offerDetailsError = action.payload?.message ?? ERROR_MESSAGES.offerDetailsLoad;

        if (action.payload?.status === StatusCodes.NOT_FOUND && action.meta.arg) {
          state.offerDetailsNotFound[action.meta.arg] = true;
        }
      })
      .addCase(submitReviewAction.pending, (state) => {
        state.reviewSubmitStatus = DataLoadingStatus.Loading;
        state.reviewSubmitError = null;
      })
      .addCase(submitReviewAction.fulfilled, (state, action) => {
        const offer = state.offerDetails[action.meta.arg.offerId];

        if (offer) {
          offer.reviews.unshift(action.payload);
        }

        state.reviewSubmitStatus = DataLoadingStatus.Success;
      })
      .addCase(submitReviewAction.rejected, (state, action) => {
        state.reviewSubmitStatus = DataLoadingStatus.Error;
        state.reviewSubmitError = action.payload ?? ERROR_MESSAGES.reviewSubmit;
      })
      .addCase(changeFavoriteStatusAction.fulfilled, (state, action) => {
        const updatedOffer = action.payload;

        const offerIndex = state.offers.findIndex((offer) => offer.id === updatedOffer.id);
        if (offerIndex !== -1) {
          state.offers[offerIndex] = updatedOffer;
        }

        const details = state.offerDetails[updatedOffer.id];
        if (details) {
          details.isBookmarked = updatedOffer.isBookmarked;
        }

        Object.values(state.nearbyOffers).forEach((nearby) => {
          const index = nearby.findIndex((offer) => offer.id === updatedOffer.id);
          if (index !== -1) {
            nearby[index] = updatedOffer;
          }
        });

        const favoriteIndex = state.favorites.findIndex((offer) => offer.id === updatedOffer.id);

        if (updatedOffer.isBookmarked) {
          if (favoriteIndex === -1) {
            state.favorites.push(updatedOffer);
          } else {
            state.favorites[favoriteIndex] = updatedOffer;
          }
        } else if (favoriteIndex !== -1) {
          state.favorites.splice(favoriteIndex, 1);
        }
      })
      .addCase(logout.fulfilled, (state) => {
        state.favorites = [];
        state.favoritesStatus = DataLoadingStatus.Idle;
        state.favoritesError = null;
        state.offers.forEach((offer) => {
          offer.isBookmarked = false;
        });
        Object.values(state.offerDetails).forEach((offer) => {
          offer.isBookmarked = false;
        });
        Object.values(state.nearbyOffers).forEach((nearby) => {
          nearby.forEach((offer) => {
            offer.isBookmarked = false;
          });
        });
      });
  },
});

export const { city } = dataSlice.actions;

export const dataReducer = dataSlice.reducer;
