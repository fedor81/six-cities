import { memo } from 'react';

import type { PlaceCard } from '../../types';
import { OfferCardBody } from '../offer-card';

type FavoriteCardProps = PlaceCard;

const FavoriteCardInner = ({
  id,
  img,
  cost,
  title,
  type,
  rating,
  isPremium,
  isBookmarked,
}: FavoriteCardProps): JSX.Element => (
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
      imageWrapperClassName="favorites__image-wrapper"
      infoClassName="favorites__card-info"
    />
  </article>
);

const FavoriteCard = memo(FavoriteCardInner);

export default FavoriteCard;
