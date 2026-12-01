import { useNavigate } from 'react-router-dom';

import { AppRoute, AuthorizationStatus } from '../const';
import { changeFavoriteStatusAction } from '../store/api-actions';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function useFavoriteToggle(): (offerId: string, isFavorite: boolean) => void {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector((state) => state.user.authorizationStatus);

  return (offerId: string, isFavorite: boolean) => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }

    dispatch(changeFavoriteStatusAction({ offerId, isFavorite: !isFavorite }));
  };
}
