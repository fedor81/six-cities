import { useMemo } from 'react';
import { Link } from 'react-router-dom';

import FavoriteCard from '../favorite-card/favorite-card';
import type { PlaceCard } from '../../types';
import { AppRoute } from '../../const';
import { groupOffersByCity } from '../../store/selectors';

type FavoritesPlacesListProps = {
  offers: PlaceCard[];
};

function FavoritesPlacesList({ offers }: FavoritesPlacesListProps): JSX.Element {
  const byCity = useMemo(() => groupOffersByCity(offers), [offers]);

  return (
    <ul className="favorites__list">
      {Object.entries(byCity).map(([cityName, cityOffers]) => (
        <li className="favorites__locations-items" key={cityName}>
          <div className="favorites__locations locations locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={AppRoute.Main}>
                <span>{cityName}</span>
              </Link>
            </div>
          </div>
          <div className="favorites__places">
            {cityOffers.map((offer) => (
              <FavoriteCard key={offer.id} {...offer} />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default FavoritesPlacesList;
