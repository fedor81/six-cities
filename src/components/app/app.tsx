import { lazy, Suspense, useEffect } from 'react';
import { Route, BrowserRouter, Routes } from 'react-router-dom';

import { AppRoute } from '../../const';
import { checkAuth, fetchFavoritesAction, fetchOffersAction } from '../../store/api-actions';
import { useAppDispatch } from '../../store/hooks';
import Main from '../../pages/main/main';
import NotFound from '../../pages/not-found/not-found';
import PrivateRoute from '../private-route/private-route';
import Spinner from '../spinner/spinner';

const Login = lazy(() => import('../../pages/login/login'));
const Favorites = lazy(() => import('../../pages/favorites/favorites'));
const Offer = lazy(() => import('../../pages/offer/offer'));

function App(): JSX.Element {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchOffersAction());
    dispatch(checkAuth())
      .unwrap()
      .then(() => {
        dispatch(fetchFavoritesAction());
      })
      .catch(() => {
        // network error — reducer уже установил статус NoAuth
      });
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route path={AppRoute.Main} element={<Main />} />
          <Route path={AppRoute.Login} element={<Login />} />
          <Route
            path={AppRoute.Favorites}
            element={
              <PrivateRoute>
                <Favorites />
              </PrivateRoute>
            }
          />
          <Route
            path={`${AppRoute.Offer}/:id`}
            element={<Offer />}
          />
          <Route path={AppRoute.NotFound} element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
