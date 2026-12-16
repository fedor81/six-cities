import type { City } from './types';

export enum AppRoute {
  Main = '/',
  Login = '/login',
  Favorites = '/favorites',
  Offer = '/offer',
  NotFound = '/404',
}

export enum SortingType {
  Popular = 'Popular',
  PriceLowToHigh = 'Price: low to high',
  PriceHighToLow = 'Price: high to low',
  TopRatedFirst = 'Top rated first',
}

export const SORTING_OPTIONS: SortingType[] = [
  SortingType.Popular,
  SortingType.PriceLowToHigh,
  SortingType.PriceHighToLow,
  SortingType.TopRatedFirst,
];

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export enum DataLoadingStatus {
  Idle = 'IDLE',
  Loading = 'LOADING',
  Success = 'SUCCESS',
  Error = 'ERROR',
}

export const TOKEN_KEY = 'six-cities-token';

export const MAX_RATING = 5;
export const MAX_PERCENT = 100;
export const MAX_OFFER_IMAGES = 6;
export const NEARBY_OFFERS_LIMIT = 3;
export const RATING_VALUES = [5, 4, 3, 2, 1];

export const ERROR_MESSAGES = {
  offersLoad: 'Не удалось загрузить предложения.',
  offersLoadNetwork: 'Не удалось загрузить предложения. Проверьте подключение и попробуйте ещё раз.',
  favoritesLoad: 'Не удалось загрузить избранные предложения.',
  favoritesLoadNetwork: 'Не удалось загрузить избранные предложения. Попробуйте ещё раз.',
  offerDetailsLoad: 'Не удалось загрузить детали предложения.',
  offerNotFound: 'Предложение не найдено.',
  reviewSubmit: 'Не удалось отправить комментарий.',
  reviewSubmitNetwork: 'Не удалось отправить комментарий. Попробуйте ещё раз.',
  favoriteUpdate: 'Не удалось обновить избранное. Попробуйте ещё раз.',
  sessionExpired: 'Сессия истекла',
  invalidCredentials: 'Неверные учётные данные',
  loginUnavailable: 'Не удалось войти. Сервер недоступен, попробуйте позже.',
} as const;

export const CITIES: City[] = [
  {
    name: 'Paris',
    location: {
      latitude: 48.85661,
      longitude: 2.351499,
      zoom: 12,
    },
  },
  {
    name: 'Cologne',
    location: {
      latitude: 50.938361,
      longitude: 6.959974,
      zoom: 13,
    },
  },
  {
    name: 'Brussels',
    location: {
      latitude: 50.846557,
      longitude: 4.351697,
      zoom: 13,
    },
  },
  {
    name: 'Amsterdam',
    location: {
      latitude: 52.370216,
      longitude: 4.895168,
      zoom: 12,
    },
  },
  {
    name: 'Hamburg',
    location: {
      latitude: 53.550341,
      longitude: 10.000654,
      zoom: 13,
    },
  },
  {
    name: 'Dusseldorf',
    location: {
      latitude: 51.225402,
      longitude: 6.776314,
      zoom: 12,
    },
  },
];
