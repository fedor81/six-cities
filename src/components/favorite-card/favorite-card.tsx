import { memo } from 'react';

import type { PlaceCard } from '../../types/place-card';
import OfferCardBody from '../offer-card/offer-card-body';

const FavoriteCardInner = ({
  id,
  img,
  cost,
  title,
  type,
  rating,
  isPremium,
  isBookmarked,
}: PlaceCard): JSX.Element => (
  <article className="favorites__card place-card">
    <OfferCardBody
      isPremium={isPremium}
      rating={rating}
      cost={cost}
      title={title}
      type={type}
      imgSrc={img}
      offerId={id}
      bookmarkActive={isBookmarked}
      imgWidth={150}
      imgHeight={110}
    />
  </article>
);

const FavoriteCard = memo(FavoriteCardInner);

export default FavoriteCard;
