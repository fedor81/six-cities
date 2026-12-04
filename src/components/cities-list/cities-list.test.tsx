import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import { makeCity } from '../../test/factories';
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
});
