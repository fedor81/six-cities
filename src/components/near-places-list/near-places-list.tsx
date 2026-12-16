import type { PlaceCard } from '../../types';
import PlaceCardComponent from '../place-card/place-card';

const handleHoverIgnore: (offerId: string | null) => void = () => {};

type NearPlacesListProps = {
  offers: PlaceCard[];
};

function NearPlacesList({ offers }: NearPlacesListProps): JSX.Element {
  return (
    <div className="near-places__list places__list">
      {offers.map((offer) => (
        <PlaceCardComponent
          key={offer.id}
          {...offer}
          isActive={false}
          onHover={handleHoverIgnore}
        />
      ))}
    </div>
  );
}

export default NearPlacesList;
