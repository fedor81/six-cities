import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders, makeCity } from '../../test';
import CitiesList from './cities-list';

describe('CitiesList', () => {
  it('renders every city link', () => {
    const cities = [makeCity('Paris'), makeCity('Amsterdam'), makeCity('Berlin')];

    renderWithProviders(
      <CitiesList cities={cities} activeCity={cities[0]} onCityChange={vi.fn()} />,
    );

    cities.forEach((city) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });

  it('marks the active city link', () => {
    const cities = [makeCity('Paris'), makeCity('Amsterdam')];

    renderWithProviders(
      <CitiesList cities={cities} activeCity={cities[1]} onCityChange={vi.fn()} />,
    );

    expect(screen.getByText(cities[1].name).closest('a')).toHaveClass('tabs__item--active');
    expect(screen.getByText(cities[0].name).closest('a')).not.toHaveClass(
      'tabs__item--active',
    );
  });

  it('reports the clicked city', async () => {
    const cities = [makeCity('Paris'), makeCity('Amsterdam')];
    const onCityChange = vi.fn();

    renderWithProviders(
      <CitiesList cities={cities} activeCity={cities[0]} onCityChange={onCityChange} />,
    );

    await userEvent.click(screen.getByText('Amsterdam'));

    expect(onCityChange).toHaveBeenCalledWith(cities[1]);
  });
});
