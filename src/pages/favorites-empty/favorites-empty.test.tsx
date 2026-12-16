import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test';
import FavoritesEmpty from './favorites-empty';

describe('FavoritesEmpty', () => {
  it('renders the empty favorites message and a link home', () => {
    const { container } = renderWithProviders(<FavoritesEmpty />);

    expect(screen.getByText('Nothing yet saved')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Save properties to narrow down search or plan your future trips.',
      ),
    ).toBeInTheDocument();
    expect(container.querySelector('.footer__logo-link')).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getAllByAltText('6 cities logo')).toHaveLength(2);
  });
});
