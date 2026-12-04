import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import type { AxiosInstance } from 'axios';

import type { RootState } from '../store';
import { dataReducer } from '../store/data-slice';
import type { DataState } from '../store/data-slice';
import { userReducer } from '../store/user-slice';
import type { UserState } from '../store/user-slice';

export const makeDataState = (overrides: Partial<DataState> = {}): DataState => ({
  ...dataReducer(undefined, { type: '@@INIT' }),
  ...overrides,
});

export const makeUserState = (overrides: Partial<UserState> = {}): UserState => ({
  ...userReducer(undefined, { type: '@@INIT' }),
  ...overrides,
});

export type RootStateOverrides = {
  data?: Partial<DataState>;
  user?: Partial<UserState>;
};

export const makeRootState = (overrides: RootStateOverrides = {}): RootState => ({
  data: makeDataState(overrides.data),
  user: makeUserState(overrides.user),
});

type TestStoreOptions = {
  preloadedState?: RootState;
  api?: AxiosInstance;
};

export function createTestStore({ preloadedState, api }: TestStoreOptions = {}) {
  return configureStore({
    reducer: {
      data: dataReducer,
      user: userReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api ?? axios.create(),
        },
      }),
  });
}
