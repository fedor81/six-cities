import { MAX_PERCENT, MAX_RATING } from '../const';

export function getRatingPercentage(rating: number): number {
  return (Math.round(rating) / MAX_RATING) * MAX_PERCENT;
}

export function getNumericRating(rating: number): string {
  return rating.toFixed(1);
}
