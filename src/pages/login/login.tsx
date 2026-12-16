import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, MouseEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import Header from '../../components/header/header';
import { AppRoute, AuthorizationStatus, CITIES, ERROR_MESSAGES } from '../../const';
import { city as cityAction } from '../../store/data-slice';
import { fetchFavoritesAction, fetchOffersAction, login } from '../../store/api-actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getAuthorizationStatus } from '../../store/selectors';
import type { LoginData } from '../../types';

function Login(): JSX.Element {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(getAuthorizationStatus);
  const [formData, setFormData] = useState<LoginData>({ email: '', password: '' });
  const [loginError, setLoginError] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const quickCity = useMemo(
    () => CITIES[Math.floor(Math.random() * CITIES.length)],
    [],
  );

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleChange = (evt: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = evt.target;
    setFormData({ ...formData, [name]: value });
    setLoginError(null);
  };

  const handleQuickCityClick = (evt: MouseEvent<HTMLAnchorElement>) => {
    evt.preventDefault();
    dispatch(cityAction(quickCity));
    navigate(AppRoute.Main);
  };

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();
    setLoginError(null);
    dispatch(login(formData))
      .unwrap()
      .then(() => {
        dispatch(fetchOffersAction());
        dispatch(fetchFavoritesAction());
      })
      .catch((error: unknown) => {
        if (isMountedRef.current) {
          setLoginError(
            typeof error === 'string' ? error : ERROR_MESSAGES.loginUnavailable,
          );
        }
      });
  };

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Main} replace />;
  }

  return (
    <div className="page page--gray page--login">
      <Header showNavigation={false} />

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" action="#" method="post" onSubmit={handleSubmit}>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">E-mail</label>
                <input
                  className="login__input form__input"
                  type="email"
                  name="email"
                  placeholder="Email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">Password</label>
                <input
                  className="login__input form__input"
                  type="password"
                  name="password"
                  placeholder="Password"
                  required
                  pattern="^(?=.*[A-Za-z])(?=.*[0-9]).{2,}$"
                  title="Пароль должен содержать минимум 2 символа, включая хотя бы одну букву и одну цифру"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
              {loginError && (
                <p className="login__error" role="alert">{loginError}</p>
              )}
              <button className="login__submit form__submit button" type="submit">Sign in</button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={AppRoute.Main} onClick={handleQuickCityClick}>
                <span>{quickCity.name}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Login;
