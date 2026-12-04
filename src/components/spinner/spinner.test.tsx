import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import Spinner from './spinner';

describe('Spinner', () => {
  it('renders the default label', () => {
    renderWithProviders(<Spinner />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Загрузка предложений…')).toBeInTheDocument();
  });

  it('renders a custom label', () => {
    renderWithProviders(<Spinner label="Loading favorites" />);

    expect(screen.getByText('Loading favorites')).toBeInTheDocument();
  });
});
