import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import MainEmpty from './main-empty';

describe('MainEmpty', () => {
  it('renders the empty state for the given city', () => {
    renderWithProviders(<MainEmpty cityName="Amsterdam" />);

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/Amsterdam/)).toBeInTheDocument();
  });
});
