import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { Route, Routes } from 'react-router-dom';

import { AuthorizationStatus } from '../../const';
import { makeOffer, makeOfferDetail, makeReview, makeServerOfferDetail, renderWithProviders, createTestStore, makeRootState } from '../../test';
import type { RootStateOverrides } from '../../test';
import Offer from './offer';

vi.mock('../../components/map/map', () => ({
  default: (props: { offers: unknown[]; selectedOfferId: string | null }) => (
    <div
      data-testid="map"
      data-offers={props.offers.length}
      data-selected={props.selectedOfferId ?? ''}
    />
  ),
}));

const pending = () => new Promise<never>(() => undefined);

describe('Offer', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  const renderOffer = (state: RootStateOverrides = {}) => {
    const store = createTestStore({
      api,
      preloadedState: makeRootState(state),
    });

    return renderWithProviders(
      <Routes>
        <Route path="/offer/:id" element={<Offer />} />
        <Route path="/404" element={<div>not found page</div>} />
        <Route path="*" element={<div />} />
      </Routes>,
      { route: '/offer/offer-1', store },
    );
  };

  const mockPendingRequests = () => {
    mockApi.onGet('/offers/offer-1').reply(pending);
    mockApi.onGet('/comments/offer-1').reply(pending);
    mockApi.onGet('/offers/offer-1/nearby').reply(pending);
  };

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('shows a spinner while the offer loads', () => {
    mockPendingRequests();

    renderOffer();

    expect(screen.getByText('Загрузка предложения…')).toBeInTheDocument();
  });

  it('shows the detail loading error', async () => {
    mockApi.onGet('/offers/offer-1').reply(500);
    mockApi.onGet('/comments/offer-1').reply(200, []);
    mockApi.onGet('/offers/offer-1/nearby').reply(200, []);

    renderOffer();

    expect(
      await screen.findByRole('heading', { name: 'Предложение не найдено' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Не удалось загрузить детали предложения.'),
    ).toBeInTheDocument();
  });

  it('redirects to 404 when the offer is marked missing', () => {
    renderOffer({
      data: { offerDetailsNotFound: { 'offer-1': true } },
    });

    expect(screen.getByText('not found page')).toBeInTheDocument();
  });

  it('renders the offer details', () => {
    const review = makeReview({ comment: 'Great stay' });
    const offer = makeOfferDetail({
      id: 'offer-1',
      title: 'Luxury apartment',
      reviews: [review],
      isPremium: true,
    });
    const nearby = makeOffer({ title: 'Nearby offer', isPremium: false });

    renderOffer({
      data: {
        offerDetails: { 'offer-1': offer },
        nearbyOffers: { 'offer-1': [nearby] },
      },
    });

    expect(screen.getByRole('heading', { name: 'Luxury apartment' })).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText(`€${offer.cost}`)).toBeInTheDocument();
    expect(screen.getByText(offer.host.name)).toBeInTheDocument();
    expect(screen.getByText(offer.description)).toBeInTheDocument();
    expect(screen.getByText('Great stay')).toBeInTheDocument();
    expect(screen.getByText('Nearby offer')).toBeInTheDocument();
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });

  it('shows at most six gallery images', () => {
    const images = Array.from({ length: 8 }, (_, index) => `img/photo-${index}.jpg`);
    const offer = makeOfferDetail({ id: 'offer-1', images, title: 'Luxury apartment' });

    renderOffer({
      data: { offerDetails: { 'offer-1': offer }, nearbyOffers: { 'offer-1': [] } },
    });

    expect(screen.getAllByRole('img', { name: 'Luxury apartment' })).toHaveLength(6);
  });

  it('marks the current offer and nearby offers on the map', () => {
    const offer = makeOfferDetail({ id: 'offer-1' });
    const nearby = [makeOffer(), makeOffer(), makeOffer()];

    renderOffer({
      data: {
        offerDetails: { 'offer-1': offer },
        nearbyOffers: { 'offer-1': nearby },
      },
    });

    expect(screen.getByTestId('map')).toHaveAttribute('data-offers', '4');
    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', 'offer-1');
  });

  it('hides the review form for a guest', () => {
    const offer = makeOfferDetail({ id: 'offer-1' });

    renderOffer({
      data: { offerDetails: { 'offer-1': offer }, nearbyOffers: { 'offer-1': [] } },
      user: { authorizationStatus: AuthorizationStatus.NoAuth },
    });

    expect(screen.queryByText('Your review')).not.toBeInTheDocument();
  });

  it('shows the review form for an authorized user', () => {
    const offer = makeOfferDetail({ id: 'offer-1' });

    renderOffer({
      data: { offerDetails: { 'offer-1': offer }, nearbyOffers: { 'offer-1': [] } },
      user: { authorizationStatus: AuthorizationStatus.Auth },
    });

    expect(screen.getByText('Your review')).toBeInTheDocument();
  });

  it('renders the review form inside the reviews section', () => {
    const offer = makeOfferDetail({ id: 'offer-1' });

    const { container } = renderOffer({
      data: { offerDetails: { 'offer-1': offer }, nearbyOffers: { 'offer-1': [] } },
      user: { authorizationStatus: AuthorizationStatus.Auth },
    });

    expect(container.querySelector('.offer__reviews .reviews__form')).toBeInTheDocument();
  });

  it('loads the offer on mount', async () => {
    const serverOffer = makeServerOfferDetail({ id: 'offer-1', title: 'Loaded offer' });
    mockApi.onGet('/offers/offer-1').reply(200, serverOffer);
    mockApi.onGet('/comments/offer-1').reply(200, []);
    mockApi.onGet('/offers/offer-1/nearby').reply(200, []);

    renderOffer();

    expect(
      await screen.findByRole('heading', { name: 'Loaded offer' }),
    ).toBeInTheDocument();
  });

  it('redirects to 404 when the server returns 404', async () => {
    mockApi.onGet('/offers/offer-1').reply(404);
    mockApi.onGet('/comments/offer-1').reply(200, []);
    mockApi.onGet('/offers/offer-1/nearby').reply(200, []);

    renderOffer();

    expect(await screen.findByText('not found page')).toBeInTheDocument();
  });
});
