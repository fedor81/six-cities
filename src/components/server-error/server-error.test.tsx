import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import ServerError from './server-error';

describe('ServerError', () => {
  it('renders the error message', () => {
    renderWithProviders(<ServerError message="Network is down" />);

    expect(screen.getByText('Не удалось загрузить предложения')).toBeInTheDocument();
    expect(screen.getByText('Network is down')).toBeInTheDocument();
  });
});
