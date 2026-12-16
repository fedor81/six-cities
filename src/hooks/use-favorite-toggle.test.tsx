import type { ReactNode } from 'react';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { act, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AuthorizationStatus } from '../const';
import { makeOffer, makeServerOffer, createTestStore, makeRootState } from '../test';
import { useFavoriteToggle } from './index';

describe('useFavoriteToggle', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  const createWrapper = (
    store: ReturnType<typeof createTestStore>,
  ) => function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          {children}
          <Routes>
            <Route path="/login" element={<div>login page</div>} />
            <Route path="*" element={<div>home page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
  };

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('redirects a guest to the login page without a request', () => {
    const store = createTestStore({
      api,
      preloadedState: makeRootState({
        user: { authorizationStatus: AuthorizationStatus.NoAuth },
      }),
    });

    const { result } = renderHook(() => useFavoriteToggle(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current('offer-1', false);
    });

    expect(screen.getByText('login page')).toBeInTheDocument();
    expect(mockApi.history.post).toHaveLength(0);
    expect(mockApi.history.delete).toHaveLength(0);
  });

  it('adds an offer to favorites for an authorized user', async () => {
    const offer = makeOffer({ id: 'offer-1', isBookmarked: false });
    const store = createTestStore({
      api,
      preloadedState: makeRootState({
        user: { authorizationStatus: AuthorizationStatus.Auth },
        data: { offers: [offer] },
      }),
    });
    mockApi
      .onPost('/favorite/offer-1/1')
      .reply(200, makeServerOffer({ id: 'offer-1', isFavorite: true }));

    const { result } = renderHook(() => useFavoriteToggle(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current('offer-1', false);
    });

    await waitFor(() => {
      expect(store.getState().data.offers[0].isBookmarked).toBe(true);
    });
    expect(mockApi.history.post).toHaveLength(1);
  });

  it('removes an offer from favorites for an authorized user', async () => {
    const offer = makeOffer({ id: 'offer-1', isBookmarked: true });
    const store = createTestStore({
      api,
      preloadedState: makeRootState({
        user: { authorizationStatus: AuthorizationStatus.Auth },
        data: { offers: [offer] },
      }),
    });
    mockApi
      .onPost('/favorite/offer-1/0')
      .reply(200, makeServerOffer({ id: 'offer-1', isFavorite: false }));

    const { result } = renderHook(() => useFavoriteToggle(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      result.current('offer-1', true);
    });

    await waitFor(() => {
      expect(store.getState().data.offers[0].isBookmarked).toBe(false);
    });
    expect(mockApi.history.post).toHaveLength(1);
    expect(mockApi.history.delete).toHaveLength(0);
  });
});
