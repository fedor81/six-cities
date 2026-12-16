import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';

import { DataLoadingStatus } from '../../const';
import { makeOffer, makeServerOffer, renderWithProviders, createTestStore, makeRootState } from '../../test';
import type { RootStateOverrides } from '../../test';
import Favorites from './favorites';

describe('Favorites', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  const renderFavorites = (state: RootStateOverrides = {}) => {
    const store = createTestStore({
      api,
      preloadedState: makeRootState(state),
    });

    return renderWithProviders(<Favorites />, { store });
  };

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('shows a spinner while favorites load', () => {
    mockApi.onGet('/favorite').reply(() => new Promise(() => undefined));
    renderFavorites({ data: { favoritesStatus: DataLoadingStatus.Loading } });

    expect(screen.getByText('Загрузка избранного…')).toBeInTheDocument();
  });

  it('shows the empty state when there are no favorites', async () => {
    mockApi.onGet('/favorite').reply(200, []);

    renderFavorites({
      data: { favorites: [], favoritesStatus: DataLoadingStatus.Success },
    });

    expect(await screen.findByText('Nothing yet saved')).toBeInTheDocument();
  });

  it('renders saved offers grouped by city', async () => {
    const savedOffer = makeOffer({ title: 'Saved offer', isBookmarked: true });
    mockApi
      .onGet('/favorite')
      .reply(200, [makeServerOffer({ id: savedOffer.id, title: savedOffer.title })]);

    renderFavorites({
      data: {
        favoritesStatus: DataLoadingStatus.Success,
        favorites: [savedOffer],
      },
    });

    expect(await screen.findByText('Saved listing')).toBeInTheDocument();
    expect(screen.getByText('Saved offer')).toBeInTheDocument();
  });

  it('loads favorites on mount', async () => {
    const offer = makeServerOffer({ title: 'Loaded offer', isFavorite: true });
    mockApi.onGet('/favorite').reply(200, [offer]);

    renderFavorites();

    await waitFor(() => {
      expect(screen.getByText('Loaded offer')).toBeInTheDocument();
    });
  });

  it('shows the server error when favorites fail to load', async () => {
    mockApi.onGet('/favorite').reply(500);

    renderFavorites();

    expect(
      await screen.findByText('Не удалось загрузить избранные предложения. Попробуйте ещё раз.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Nothing yet saved')).not.toBeInTheDocument();
  });
});
