import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';

import { SORTING_OPTIONS, SortingType } from '../../const';
import { renderWithProviders } from '../../test/render';
import SortingOptions from './sorting-options';

describe('SortingOptions', () => {
  it('renders the current sorting and every option', () => {
    const { container } = renderWithProviders(
      <SortingOptions currentSorting={SortingType.Popular} onSortingChange={vi.fn()} />,
    );

    expect(screen.getByText('Sort by')).toBeInTheDocument();
    expect(container.querySelectorAll('.places__option')).toHaveLength(
      SORTING_OPTIONS.length,
    );
    expect(container.querySelector('.places__option--active')).toHaveTextContent(
      SortingType.Popular,
    );
  });

  it('marks the selected option', () => {
    const { container } = renderWithProviders(
      <SortingOptions
        currentSorting={SortingType.PriceLowToHigh}
        onSortingChange={vi.fn()}
      />,
    );

    expect(container.querySelector('.places__option--active')).toHaveTextContent(
      SortingType.PriceLowToHigh,
    );
  });
});
