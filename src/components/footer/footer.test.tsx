import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import Footer from './footer';

describe('Footer', () => {
  it('renders the logo link to the main page', () => {
    const { container } = renderWithProviders(<Footer />);

    expect(screen.getByAltText('6 cities logo')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/');
    expect(container.querySelector('footer')).not.toHaveClass('container');
  });

  it('adds the container class when requested', () => {
    const { container } = renderWithProviders(<Footer withContainer />);

    expect(container.querySelector('footer')).toHaveClass('container');
  });
});
