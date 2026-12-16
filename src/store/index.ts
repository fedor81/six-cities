import { configureStore } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import { StatusCodes } from 'http-status-codes';

import { createAPI } from '../api';
import { AuthorizationStatus } from '../const';
import { dataReducer } from './data-slice';
import { userReducer, authorizationStatus } from './user-slice';

const api = createAPI();

export const STORE = configureStore({
  reducer: {
    data: dataReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: {
        extraArgument: api,
      },
    }),
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === StatusCodes.UNAUTHORIZED) {
      STORE.dispatch(authorizationStatus(AuthorizationStatus.NoAuth));
    }

    return Promise.reject(error);
  },
);

export type RootState = ReturnType<typeof STORE.getState>;
export type AppDispatch = typeof STORE.dispatch;
