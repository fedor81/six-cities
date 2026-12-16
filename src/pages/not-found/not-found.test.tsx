import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test';
import NotFound from './not-found';

describe('NotFound', () => {
  it('renders the message and a link to the main page', () => {
    renderWithProviders(<NotFound />);

    expect(
      screen.getByRole('heading', { name: '404. Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to main page' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});
