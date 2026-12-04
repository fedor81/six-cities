import faker from 'faker';

import { PlaceCardType } from '../types/place-card';
import type { City, PlaceCard } from '../types/place-card';
import type { OfferDetail, Review, User } from '../types/offer';
import type {
  AuthInfoResponse,
  OfferDetailResponse,
  OfferPreviewResponse,
  ReviewResponse,
  UserResponse,
} from '../types/server';

export const makeCity = (name = faker.address.cityName()): City => ({
  name,
  location: {
    latitude: faker.datatype.number(),
    longitude: faker.datatype.number(),
    zoom: faker.datatype.number({ min: 1, max: 20 }),
  },
});

export const makeUser = (): User => ({
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
});

export const makeOffer = (overrides: Partial<PlaceCard> = {}): PlaceCard => ({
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

export const makeReview = (overrides: Partial<Review> = {}): Review => ({
  id: faker.datatype.uuid(),
  date: faker.date.recent().toISOString(),
  user: makeUser(),
  comment: faker.lorem.sentence(),
  rating: 5,
  ...overrides,
});

export const makeOfferDetail = (
  overrides: Partial<OfferDetail> = {},
): OfferDetail => ({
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

export const makeAuthInfo = (): AuthInfoResponse => ({
  email: faker.internet.email(),
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
  token: faker.datatype.uuid(),
});

export const makeServerUser = (): UserResponse => ({
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
});

export const makeServerOffer = (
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

export const makeServerReview = (
  overrides: Partial<ReviewResponse> = {},
): ReviewResponse => ({
  id: faker.datatype.uuid(),
  date: faker.date.recent().toISOString(),
  user: makeServerUser(),
  comment: faker.lorem.sentence(),
  rating: faker.datatype.number({ min: 1, max: 5 }),
  ...overrides,
});

export const makeServerOfferDetail = (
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
