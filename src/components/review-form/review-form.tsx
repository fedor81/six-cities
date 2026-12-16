import { useState, useCallback, useEffect, useRef, Fragment } from 'react';

import { DataLoadingStatus, RATING_VALUES } from '../../const';
import { submitReviewAction } from '../../store/api-actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getReviewSubmitError, getReviewSubmitStatus } from '../../store/selectors';

const MIN_REVIEW_LENGTH = 50;
const MAX_REVIEW_LENGTH = 300;
const NO_RATING = 0;
const EMPTY_REVIEW = { text: '', rating: NO_RATING };

const RATING_TITLES: Record<number, string> = {
  5: 'perfect',
  4: 'good',
  3: 'not bad',
  2: 'badly',
  1: 'terribly',
};

type ReviewFormProps = {
  offerId: string;
};

function ReviewForm({ offerId }: ReviewFormProps): JSX.Element {
  const dispatch = useAppDispatch();
  const reviewSubmitStatus = useAppSelector(getReviewSubmitStatus);
  const reviewSubmitError = useAppSelector(getReviewSubmitError);
  const [review, setReview] = useState({ ...EMPTY_REVIEW });
  const isMountedRef = useRef(true);

  const isSubmitting = reviewSubmitStatus === DataLoadingStatus.Loading;

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isSubmitDisabled =
    isSubmitting ||
    review.rating === NO_RATING ||
    review.text.length < MIN_REVIEW_LENGTH ||
    review.text.length > MAX_REVIEW_LENGTH;

  const handleTextareaChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setReview((prev) => ({ ...prev, text: e.target.value }));
    },
    [],
  );

  const handleRatingChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setReview((prev) => ({ ...prev, rating: Number(e.target.value) }));
    },
    [],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (isSubmitDisabled) {
        return;
      }

      dispatch(submitReviewAction({ offerId, data: { comment: review.text, rating: review.rating } }))
        .unwrap()
        .then(() => {
          if (isMountedRef.current) {
            setReview({ ...EMPTY_REVIEW });
          }
        })
        .catch(() => undefined);
    },
    [dispatch, offerId, review, isSubmitDisabled],
  );

  return (
    <form className="reviews__form form" onSubmit={handleSubmit} method="post">
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>
      <div className="reviews__rating-form form__rating">
        {RATING_VALUES.map((star) => (
          <Fragment key={star}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={star}
              id={`${star}-stars`}
              type="radio"
              checked={review.rating === star}
              onChange={handleRatingChange}
              disabled={isSubmitting}
            />
            <label
              htmlFor={`${star}-stars`}
              className="reviews__rating-label form__rating-label"
              title={RATING_TITLES[star]}
            >
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star" />
              </svg>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={review.text}
        onChange={handleTextareaChange}
        disabled={isSubmitting}
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set&nbsp;
          <span className="reviews__star">rating</span> and describe your
          stay&nbsp; with at least&nbsp;
          <b className="reviews__text-amount">{MIN_REVIEW_LENGTH} characters</b>
          .
        </p>
        {reviewSubmitError && (
          <p className="reviews__help">
            <b className="reviews__text-amount">{reviewSubmitError}</b>
          </p>
        )}
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={isSubmitDisabled}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default ReviewForm;
