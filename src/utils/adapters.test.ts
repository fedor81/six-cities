import { describe, expect, it } from 'vitest';

import { makeServerOffer, makeServerOfferDetail, makeServerReview } from '../test';
import { adaptOfferDetailToClient, adaptOfferToClient } from './adapters';

describe('adaptOfferToClient', () => {
  it('keeps the fractional server rating', () => {
    const serverOffer = makeServerOffer({ rating: 4.8 });

    const offer = adaptOfferToClient(serverOffer);

    expect(offer.rating).toBe(4.8);
  });

  it('clamps the rating to the 0..5 range', () => {
    expect(adaptOfferToClient(makeServerOffer({ rating: 7 })).rating).toBe(5);
    expect(adaptOfferToClient(makeServerOffer({ rating: -1 })).rating).toBe(0);
  });

  it('maps server fields to client fields', () => {
    const serverOffer = makeServerOffer({
      price: 300,
      previewImage: 'img/offer.jpg',
      type: 'house',
      isFavorite: true,
      isPremium: true,
    });

    const offer = adaptOfferToClient(serverOffer);

    expect(offer.cost).toBe(300);
    expect(offer.img).toBe('img/offer.jpg');
    expect(offer.type).toBe('House');
    expect(offer.isBookmarked).toBe(true);
    expect(offer.isPremium).toBe(true);
  });
});

describe('adaptOfferDetailToClient', () => {
  it('keeps the fractional rating and adapts reviews', () => {
    const serverOffer = makeServerOfferDetail({ rating: 4.8 });
    const serverReview = makeServerReview({ rating: 4 });

    const offer = adaptOfferDetailToClient(serverOffer, [serverReview]);

    expect(offer.rating).toBe(4.8);
    expect(offer.reviews).toHaveLength(1);
    expect(offer.reviews[0].rating).toBe(4);
  });
});
