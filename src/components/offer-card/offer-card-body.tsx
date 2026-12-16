import { Link } from 'react-router-dom';

import type { PlaceCardType, Rating } from '../../types';
import { AppRoute } from '../../const';
import { getRatingPercentage } from '../../utils';
import RatingBar from './rating-bar';
import PriceBlock from './price-block';

type OfferCardBodyProps = {
  isPremium: boolean;
  rating: Rating;
  cost: number;
  title: string;
  type: PlaceCardType;
  imgSrc: string;
  offerId: string;
  bookmarkActive: boolean;
  imgWidth?: number;
  imgHeight?: number;
  imageWrapperClassName?: string;
  infoClassName?: string;
};

function OfferCardBody({
  isPremium,
  rating,
  cost,
  title,
  type,
  imgSrc,
  offerId,
  bookmarkActive,
  imgWidth = 260,
  imgHeight = 200,
  imageWrapperClassName = '',
  infoClassName = '',
}: OfferCardBodyProps): JSX.Element {
  return (
    <>
      {isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={`${imageWrapperClassName} place-card__image-wrapper`.trim()}>
        <Link to={`${AppRoute.Offer}/${offerId}`}>
          <img
            className="place-card__image"
            src={imgSrc}
            width={imgWidth}
            height={imgHeight}
            alt="Place image"
            loading="lazy"
            decoding="async"
          />
        </Link>
      </div>
      <div className={`${infoClassName} place-card__info`.trim()}>
        <PriceBlock cost={cost} offerId={offerId} bookmarkActive={bookmarkActive} />
        <div className="place-card__rating rating">
          <RatingBar rating={getRatingPercentage(rating)} />
        </div>
        <h2 className="place-card__name">
          <Link to={`${AppRoute.Offer}/${offerId}`}>{title}</Link>
        </h2>
        <p className="place-card__type">{type}</p>
      </div>
    </>
  );
}

export default OfferCardBody;
export type { OfferCardBodyProps };
