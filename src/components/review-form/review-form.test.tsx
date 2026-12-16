import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';

import { DataLoadingStatus } from '../../const';
import { makeServerReview, renderWithProviders, createTestStore, makeRootState } from '../../test';
import type { RootStateOverrides } from '../../test';
import ReviewForm from './review-form';

const VALID_COMMENT = 'a'.repeat(50);

describe('ReviewForm', () => {
  let api: AxiosInstance;
  let mockApi: MockAdapter;

  const renderForm = (state: RootStateOverrides = {}) => {
    const store = createTestStore({
      api,
      preloadedState: makeRootState(state),
    });

    return renderWithProviders(<ReviewForm offerId="offer-1" />, { store });
  };

  const fillValidReview = async () => {
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByPlaceholderText(/Tell how was your stay/), VALID_COMMENT);
  };

  beforeEach(() => {
    api = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
  });

  afterEach(() => {
    mockApi.restore();
  });

  it('keeps the submit button disabled until the review is valid', async () => {
    renderForm();

    const submit = screen.getByRole('button', { name: 'Submit' });
    expect(submit).toBeDisabled();

    await userEvent.click(screen.getByTitle('perfect'));
    expect(submit).toBeDisabled();

    await userEvent.type(screen.getByPlaceholderText(/Tell how was your stay/), 'short');
    expect(submit).toBeDisabled();

    await userEvent.type(
      screen.getByPlaceholderText(/Tell how was your stay/),
      VALID_COMMENT.slice(5),
    );
    expect(submit).toBeEnabled();
  });

  it('disables the form while submitting', () => {
    renderForm({ data: { reviewSubmitStatus: DataLoadingStatus.Loading } });

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    expect(screen.getByPlaceholderText(/Tell how was your stay/)).toBeDisabled();
    expect(document.getElementById('5-stars')).toBeDisabled();
  });

  it('submits the review and resets the form', async () => {
    mockApi.onPost('/comments/offer-1').reply(200, makeServerReview());
    renderForm();

    await fillValidReview();
    expect(document.getElementById('5-stars')).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Tell how was your stay/)).toHaveValue('');
    });
    expect(document.getElementById('5-stars')).not.toBeChecked();
    expect(mockApi.history.post).toHaveLength(1);
    expect(JSON.parse(mockApi.history.post[0].data as string)).toEqual({
      comment: VALID_COMMENT,
      rating: 5,
    });
  });

  it('keeps the review and shows an error when submitting fails', async () => {
    mockApi.onPost('/comments/offer-1').reply(500);
    renderForm();

    await fillValidReview();
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(
      await screen.findByText('Не удалось отправить комментарий. Попробуйте ещё раз.'),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Tell how was your stay/)).toHaveValue(VALID_COMMENT);
  });
});
