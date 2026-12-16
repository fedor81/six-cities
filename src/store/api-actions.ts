import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import { StatusCodes } from 'http-status-codes';

import { ERROR_MESSAGES, NEARBY_OFFERS_LIMIT } from '../const';
import { dropToken, saveToken } from '../api';
import type { PlaceCard, OfferDetail, Review, AuthInfoResponse, LoginData, OfferDetailResponse, OfferPreviewResponse, ReviewResponse } from '../types';
import { adaptOfferToClient, adaptOfferDetailToClient, adaptReviewToClient } from '../utils';

type ThunkConfig<TReject = string> = {
  extra: import('axios').AxiosInstance;
  rejectValue: TReject;
};

type OfferDetailsPayload = {
  offer: OfferDetail;
  nearbyOffers: PlaceCard[];
};

type OfferDetailsError = {
  status: number | null;
  message: string;
};

type ReviewData = {
  comment: string;
  rating: number;
};

type ReviewSubmitArg = {
  offerId: string;
  data: ReviewData;
};

type ChangeFavoriteArg = {
  offerId: string;
  isFavorite: boolean;
};

export const checkAuth = createAsyncThunk<AuthInfoResponse, undefined, ThunkConfig>(
  'user/checkAuth',
  async (_arg, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<AuthInfoResponse>('/login');
      saveToken(data.token);
      return data;
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === StatusCodes.UNAUTHORIZED) {
        return rejectWithValue(ERROR_MESSAGES.sessionExpired);
      }
      throw error;
    }
  }
);

export const login = createAsyncThunk<AuthInfoResponse, LoginData, ThunkConfig>(
  'user/login',
  async (authData, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthInfoResponse>('/login', authData);
      saveToken(data.token);
      return data;
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === StatusCodes.UNAUTHORIZED) {
        return rejectWithValue(ERROR_MESSAGES.invalidCredentials);
      }
      return rejectWithValue(ERROR_MESSAGES.loginUnavailable);
    }
  }
);

export const logout = createAsyncThunk<void, undefined, ThunkConfig>(
  'user/logout',
  async (_arg, { extra: api }) => {
    try {
      await api.delete('/logout');
    } catch {
      // даже если сервер недоступен, локальную сессию нужно сбросить
    } finally {
      dropToken();
    }
  }
);

export const fetchOffersAction = createAsyncThunk<PlaceCard[], undefined, ThunkConfig>(
  'data/fetchOffers',
  async (_arg, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<OfferPreviewResponse[]>('/offers');
      return data.map(adaptOfferToClient);
    } catch {
      return rejectWithValue(ERROR_MESSAGES.offersLoadNetwork);
    }
  }
);

export const fetchFavoritesAction = createAsyncThunk<PlaceCard[], undefined, ThunkConfig>(
  'data/fetchFavorites',
  async (_arg, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<OfferPreviewResponse[]>('/favorite');
      return data.map(adaptOfferToClient);
    } catch {
      return rejectWithValue(ERROR_MESSAGES.favoritesLoadNetwork);
    }
  }
);

export const fetchOfferDetailsAction = createAsyncThunk<
  OfferDetailsPayload,
  string,
  ThunkConfig<OfferDetailsError>
>(
  'data/fetchOfferDetails',
  async (offerId, { extra: api, rejectWithValue }) => {
    try {
      const [{ data: offer }, { data: reviews }, { data: nearby }] = await Promise.all([
        api.get<OfferDetailResponse>(`/offers/${offerId}`),
        api.get<ReviewResponse[]>(`/comments/${offerId}`),
        api.get<OfferPreviewResponse[]>(`/offers/${offerId}/nearby`),
      ]);

      return {
        offer: adaptOfferDetailToClient(offer, reviews),
        nearbyOffers: nearby.slice(0, NEARBY_OFFERS_LIMIT).map(adaptOfferToClient),
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status ?? null;

      return rejectWithValue({
        status,
        message: status === StatusCodes.NOT_FOUND
          ? ERROR_MESSAGES.offerNotFound
          : ERROR_MESSAGES.offerDetailsLoad,
      });
    }
  }
);

export const submitReviewAction = createAsyncThunk<Review, ReviewSubmitArg, ThunkConfig>(
  'data/submitReview',
  async ({ offerId, data: reviewData }, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<ReviewResponse>(`/comments/${offerId}`, reviewData);
      return adaptReviewToClient(data);
    } catch {
      return rejectWithValue(ERROR_MESSAGES.reviewSubmitNetwork);
    }
  }
);

export const changeFavoriteStatusAction = createAsyncThunk<PlaceCard, ChangeFavoriteArg, ThunkConfig>(
  'data/changeFavoriteStatus',
  async ({ offerId, isFavorite }, { extra: api, rejectWithValue }) => {
    try {
      const { data } = isFavorite
        ? await api.post<OfferPreviewResponse>(`/favorite/${offerId}`)
        : await api.delete<OfferPreviewResponse>(`/favorite/${offerId}`);

      return adaptOfferToClient(data);
    } catch {
      return rejectWithValue(ERROR_MESSAGES.favoriteUpdate);
    }
  }
);

