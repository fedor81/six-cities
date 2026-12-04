import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';

import { PlaceCardType } from '../../types/place-card';
import { renderWithProviders } from '../../test/render';
import { BookmarkButton, OfferBookmarkButton, OfferCardBody, RatingBar } from '.';
import type { OfferCardBodyProps } from '.';
import BookmarkIcon from './bookmark-icon';
import PriceBlock from './price-block';

describe('RatingBar', () => {
  it('renders the rating width', () => {
    const { container } = renderWithProviders(<RatingBar rating={80} />);

    expect(container.querySelector('.rating__stars span')).toHaveStyle({ width: '80%' });
    expect(screen.getByText('Rating')).toBeInTheDocument();
  });
});

describe('BookmarkIcon', () => {
  it('renders an svg with the given size and class', () => {
    const { container } = renderWithProviders(
      <BookmarkIcon width={31} height={33} className="offer__bookmark-icon" />,
    );

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '31');
    expect(svg).toHaveAttribute('height', '33');
    expect(svg).toHaveClass('offer__bookmark-icon');
  });
});

describe('BookmarkButton', () => {
  it('renders the inactive state', () => {
    renderWithProviders(<BookmarkButton isActive={false} offerId="offer-1" />);

    expect(screen.getByText('To bookmarks')).toBeInTheDocument();
    expect(screen.getByRole('button')).not.toHaveClass('place-card__bookmark-button--active');
  });

  it('renders the active state', () => {
    renderWithProviders(<BookmarkButton isActive offerId="offer-1" />);

    expect(screen.getByText('In bookmarks')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveClass('place-card__bookmark-button--active');
  });
});

describe('OfferBookmarkButton', () => {
  it('renders the active offer bookmark state', () => {
    renderWithProviders(<OfferBookmarkButton isActive offerId="offer-1" />);

    expect(screen.getByText('In bookmarks')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveClass('offer__bookmark-button--active');
  });
});

describe('PriceBlock', () => {
  it('renders the price and bookmark button', () => {
    renderWithProviders(
      <PriceBlock cost={120} offerId="offer-1" bookmarkActive={false} />,
    );

    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});

describe('OfferCardBody', () => {
  const props: OfferCardBodyProps = {
    isPremium: true,
    rating: 80,
    cost: 120,
    title: 'Nice apartment',
    type: PlaceCardType.Apartment,
    imgSrc: 'img/offer-1.jpg',
    offerId: 'offer-1',
    bookmarkActive: false,
  };

  it('renders premium, link, image and info', () => {
    renderWithProviders(<OfferCardBody {...props} />);

    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/offer/offer-1');
    expect(screen.getByAltText('Place image')).toHaveAttribute('src', 'img/offer-1.jpg');
    expect(screen.getByText('Nice apartment')).toBeInTheDocument();
    expect(screen.getByText(PlaceCardType.Apartment)).toBeInTheDocument();
  });

  it('hides the premium badge when the offer is not premium', () => {
    renderWithProviders(<OfferCardBody {...props} isPremium={false} />);

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('applies custom image dimensions', () => {
    renderWithProviders(<OfferCardBody {...props} imgWidth={150} imgHeight={110} />);

    expect(screen.getByAltText('Place image')).toHaveAttribute('width', '150');
    expect(screen.getByAltText('Place image')).toHaveAttribute('height', '110');
  });
});
