import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DataLoadingStatus, SortingType } from '../../const';
import { makeCity, makeOffer, renderWithProviders, createTestStore, makeRootState } from '../../test';
import type { RootStateOverrides } from '../../test';
import Main from './main';

vi.mock('../../components/map/map', () => ({
  default: (props: { offers: unknown[]; selectedOfferId: string | null }) => (
    <div
      data-testid="map"
      data-offers={props.offers.length}
      data-selected={props.selectedOfferId ?? ''}
    />
  ),
}));

describe('Main', () => {
  const renderMain = (state: RootStateOverrides = {}) => {
    const store = createTestStore({ preloadedState: makeRootState(state) });

    return renderWithProviders(<Main />, { store });
  };

  it('shows a spinner while offers load', () => {
    renderMain({ data: { offersStatus: DataLoadingStatus.Loading } });

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows the empty state for a city without offers', () => {
    renderMain({
      data: { offers: [], offersStatus: DataLoadingStatus.Success },
    });

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });

  it('shows the server error message', () => {
    renderMain({
      data: {
        offersStatus: DataLoadingStatus.Error,
        offersError: 'Network is down',
      },
    });

    expect(screen.getByText('Не удалось загрузить предложения')).toBeInTheDocument();
    expect(screen.getByText('Network is down')).toBeInTheDocument();
  });

  it('renders offers for the active city and the map', () => {
    const city = makeCity('Paris');
    const offers = [makeOffer({ city }), makeOffer({ city })];

    renderMain({
      data: { city, offers, offersStatus: DataLoadingStatus.Success },
    });

    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getByText(offers[0].title)).toBeInTheDocument();
    expect(screen.getByText(offers[1].title)).toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-offers', '2');
  });

  it('switches the city when a city link is clicked', async () => {
    const paris = makeCity('Paris');
    const amsterdam = makeCity('Amsterdam');
    const offers = [
      makeOffer({ city: paris }),
      makeOffer({ city: amsterdam }),
    ];

    renderMain({
      data: { city: paris, offers, offersStatus: DataLoadingStatus.Success },
    });

    await userEvent.click(screen.getByText('Amsterdam'));

    expect(screen.getByText('1 places to stay in Amsterdam')).toBeInTheDocument();
  });

  it('sorts offers when a sorting option is clicked', async () => {
    const city = makeCity('Paris');
    const expensive = makeOffer({ city, cost: 500, title: 'Expensive' });
    const cheap = makeOffer({ city, cost: 100, title: 'Cheap' });

    const { container } = renderMain({
      data: { city, offers: [expensive, cheap], offersStatus: DataLoadingStatus.Success },
    });

    await userEvent.click(container.querySelector('.places__sorting-type') as Element);
    await userEvent.click(screen.getByText(SortingType.PriceLowToHigh));

    const titles = Array.from(container.querySelectorAll('.place-card__name')).map(
      (element) => element.textContent,
    );
    expect(titles).toEqual(['Cheap', 'Expensive']);
  });

  it('passes the hovered offer to the map', () => {
    const city = makeCity('Paris');
    const offer = makeOffer({ city });

    const { container } = renderMain({
      data: { city, offers: [offer], offersStatus: DataLoadingStatus.Success },
    });

    fireEvent.mouseEnter(container.querySelector('article') as Element);

    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', offer.id);

    fireEvent.mouseLeave(container.querySelector('article') as Element);

    expect(screen.getByTestId('map')).toHaveAttribute('data-selected', '');
  });
});
