import { useEffect } from 'react';

import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import FavoritesPlacesList from '../../components/favorites-places-list/favorites-places-list';
import ServerError from '../../components/server-error/server-error';
import Spinner from '../../components/spinner/spinner';
import { DataLoadingStatus, ERROR_MESSAGES } from '../../const';
import { fetchFavoritesAction } from '../../store/api-actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getFavorites, getFavoritesError, getFavoritesStatus } from '../../store/selectors';
import FavoritesEmpty from '../favorites-empty/favorites-empty';

function Favorites(): JSX.Element {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector(getFavorites);
  const favoritesStatus = useAppSelector(getFavoritesStatus);
  const favoritesError = useAppSelector(getFavoritesError);

  useEffect(() => {
    dispatch(fetchFavoritesAction());
  }, [dispatch]);

  const isLoading = favoritesStatus === DataLoadingStatus.Idle
    || favoritesStatus === DataLoadingStatus.Loading;

  if (isLoading) {
    return (
      <div className="page">
        <Header />
        <main className="page__main page__main--favorites">
          <div className="page__favorites-container container">
            <Spinner label="Загрузка избранного…" />
          </div>
        </main>
        <Footer withContainer />
      </div>
    );
  }

  if (favoritesStatus === DataLoadingStatus.Error) {
    return (
      <div className="page">
        <Header />
        <main className="page__main page__main--favorites">
          <div className="page__favorites-container container">
            <ServerError message={favoritesError ?? ERROR_MESSAGES.favoritesLoad} />
          </div>
        </main>
        <Footer withContainer />
      </div>
    );
  }

  if (favorites.length === 0) {
    return <FavoritesEmpty />;
  }

  return (
    <div className="page">
      <Header />

      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>
            <FavoritesPlacesList offers={favorites} />
          </section>
        </div>
      </main>
      <Footer withContainer />
    </div>
  );
}

export default Favorites;
