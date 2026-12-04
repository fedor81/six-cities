import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import faker from 'faker';

import type { City } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import CitiesList from './cities-list';

const makeCity = (name = faker.address.cityName()): City => ({
  name,
  location: {
    latitude: faker.datatype.number(),
    longitude: faker.datatype.number(),
    zoom: faker.datatype.number({ min: 1, max: 20 }),
  },
});

describe('CitiesList', () => {
  it('renders every city link', () => {
    const cities = [makeCity(), makeCity(), makeCity()];

    renderWithProviders(
      <CitiesList cities={cities} activeCity={cities[0]} onCityChange={vi.fn()} />,
    );

    cities.forEach((city) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });

  it('marks the active city link', () => {
    const cities = [makeCity(), makeCity()];

    renderWithProviders(
      <CitiesList cities={cities} activeCity={cities[1]} onCityChange={vi.fn()} />,
    );

    expect(screen.getByText(cities[1].name).closest('a')).toHaveClass('tabs__item--active');
    expect(screen.getByText(cities[0].name).closest('a')).not.toHaveClass(
      'tabs__item--active',
    );
  });
});
