import clsx from 'classnames';

import { useFavoriteToggle } from '../../hooks';

type BookmarkButtonProps = {
  isActive: boolean;
  offerId: string;
};

function BookmarkButton({ isActive, offerId }: BookmarkButtonProps): JSX.Element {
  const handleFavoriteToggle = useFavoriteToggle();

  return (
    <button
      className={clsx(
        'place-card__bookmark-button',
        'button',
        { 'place-card__bookmark-button--active': isActive },
      )}
      type="button"
      onClick={() => handleFavoriteToggle(offerId, isActive)}
    >
      <svg className="place-card__bookmark-icon" width="18" height="19">
        <use xlinkHref="#icon-bookmark"></use>
      </svg>
      <span className="visually-hidden">{isActive ? 'In bookmarks' : 'To bookmarks'}</span>
    </button>
  );
}

export default BookmarkButton;
