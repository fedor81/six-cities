import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { Route, Routes } from 'react-router-dom';

import { AuthorizationStatus, CITIES, DataLoadingStatus } from '../../const';
import { makeAuthInfo, renderWithProviders, createTestStore, makeRootState } from '../../test';
import type { RootStateOverrides } from '../../test';
import Login from './login';

describe('Login', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  const renderLogin = (state: RootStateOverrides = {}) => {
    const store = createTestStore({
      api,
      preloadedState: makeRootState(state),
    });

    return renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>main page</div>} />
      </Routes>,
      { route: '/login', store },
    );
  };

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    mockApi.restore();
    vi.restoreAllMocks();
  });

  it('renders the login form', () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  });

  it('submits credentials and redirects on success', async () => {
    const authInfo = makeAuthInfo();
    mockApi.onPost('/login').reply(200, authInfo);
    mockApi.onGet('/offers').reply(200, []);
    mockApi.onGet('/favorite').reply(200, []);
    const { store } = renderLogin();

    await userEvent.type(screen.getByPlaceholderText('Email'), 'user@mail.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password1');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(mockApi.history.post).toHaveLength(1));
    await waitFor(() =>
      expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth),
    );
    expect(await screen.findByText('main page')).toBeInTheDocument();
    expect(JSON.parse(mockApi.history.post[0].data as string)).toEqual({
      email: 'user@mail.com',
      password: 'password1',
    });
    await waitFor(() => {
      expect(store.getState().data.offersStatus).toBe(DataLoadingStatus.Success);
      expect(store.getState().data.favoritesStatus).toBe(DataLoadingStatus.Success);
    });
  });

  it('stays on the page when the credentials are rejected', async () => {
    mockApi.onPost('/login').reply(401);
    renderLogin();

    await userEvent.type(screen.getByPlaceholderText('Email'), 'user@mail.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password1');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(mockApi.history.post).toHaveLength(1));
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.queryByText('main page')).not.toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Неверные учётные данные');
  });

  it('shows a server unavailable message when login fails unexpectedly', async () => {
    mockApi.onPost('/login').reply(500);
    renderLogin();

    await userEvent.type(screen.getByPlaceholderText('Email'), 'user@mail.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password1');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось войти. Сервер недоступен, попробуйте позже.',
    );
  });

  it('redirects an authorized user to the main page', () => {
    renderLogin({
      user: { authorizationStatus: AuthorizationStatus.Auth },
    });

    expect(screen.getByText('main page')).toBeInTheDocument();
  });

  it('opens a random city on the main page', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    const expectedCity = CITIES[Math.floor(0.8 * CITIES.length)];
    const { store } = renderLogin();

    expect(screen.getByRole('link', { name: expectedCity.name })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: expectedCity.name }));

    expect(store.getState().data.city.name).toBe(expectedCity.name);
    expect(screen.getByText('main page')).toBeInTheDocument();
  });
});
