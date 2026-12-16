import clsx from 'classnames';

import { useFavoriteToggle } from '../../hooks';
import BookmarkIcon from './bookmark-icon';

type OfferBookmarkButtonProps = {
  offerId: string;
  isActive: boolean;
};

function OfferBookmarkButton({ offerId, isActive }: OfferBookmarkButtonProps): JSX.Element {
  const handleFavoriteToggle = useFavoriteToggle();

  return (
    <button
      className={clsx(
        'offer__bookmark-button',
        'button',
        { 'offer__bookmark-button--active': isActive },
      )}
      type="button"
      onClick={() => handleFavoriteToggle(offerId, isActive)}
    >
      <BookmarkIcon width={31} height={33} className="offer__bookmark-icon" />
      <span className="visually-hidden">{isActive ? 'In bookmarks' : 'To bookmarks'}</span>
    </button>
  );
}

export default OfferBookmarkButton;
