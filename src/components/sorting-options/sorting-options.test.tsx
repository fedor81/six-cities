import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SORTING_OPTIONS, SortingType } from '../../const';
import { renderWithProviders } from '../../test';
import SortingOptions from './sorting-options';

describe('SortingOptions', () => {
  it('renders the current sorting and every option', () => {
    const { container } = renderWithProviders(
      <SortingOptions currentSorting={SortingType.Popular} onSortingChange={vi.fn()} />,
    );

    expect(screen.getByText('Sort by')).toBeInTheDocument();
    expect(container.querySelector('.places__sorting')).toHaveTextContent('Sort by Popular');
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

  it('toggles the options list when the current sorting is clicked', async () => {
    const { container } = renderWithProviders(
      <SortingOptions currentSorting={SortingType.Popular} onSortingChange={vi.fn()} />,
    );
    const options = container.querySelector('.places__options');

    await userEvent.click(container.querySelector('.places__sorting-type') as Element);
    expect(options).toHaveClass('places__options--opened');

    await userEvent.click(container.querySelector('.places__sorting-type') as Element);
    expect(options).not.toHaveClass('places__options--opened');
  });

  it('calls the sorting change callback and closes the list', async () => {
    const onSortingChange = vi.fn();
    const { container } = renderWithProviders(
      <SortingOptions currentSorting={SortingType.Popular} onSortingChange={onSortingChange} />,
    );

    await userEvent.click(container.querySelector('.places__sorting-type') as Element);
    await userEvent.click(screen.getByText(SortingType.TopRatedFirst));

    expect(onSortingChange).toHaveBeenCalledWith(SortingType.TopRatedFirst);
    expect(container.querySelector('.places__options')).not.toHaveClass(
      'places__options--opened',
    );
  });
});
