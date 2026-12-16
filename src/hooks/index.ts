import { useNavigate } from 'react-router-dom';

import { AppRoute, AuthorizationStatus } from '../const';
import { changeFavoriteStatusAction } from '../store/api-actions';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { getAuthorizationStatus } from '../store/selectors';

export function useFavoriteToggle(): (offerId: string, isFavorite: boolean) => void {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(getAuthorizationStatus);

  const handleFavoriteToggle = (offerId: string, isFavorite: boolean) => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }

    dispatch(changeFavoriteStatusAction({ offerId, isFavorite: !isFavorite }));
  };

  return handleFavoriteToggle;
}
