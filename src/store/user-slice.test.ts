import { beforeEach, describe, expect, it, vi } from 'vitest';
import faker from 'faker';

vi.mock('../api', () => ({
  saveToken: vi.fn(),
  dropToken: vi.fn(),
  createAPI: vi.fn(),
}));

import { dropToken, saveToken } from '../api';
import { AuthorizationStatus } from '../const';
import { makeAuthInfo, makeUserState } from '../test';
import { checkAuth, login, logout } from './api-actions';
import { authorizationStatus, userReducer } from './user-slice';

describe('userReducer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the initial state', () => {
    const state = userReducer(undefined, { type: '@@INIT' });

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    expect(state.user).toBeNull();
  });

  it('handles authorizationStatus', () => {
    const state = userReducer(
      makeUserState(),
      authorizationStatus(AuthorizationStatus.Auth),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
  });

  describe('checkAuth', () => {
    it('authorizes without side effects on fulfilled', () => {
      const user = makeAuthInfo();
      const state = userReducer(
        makeUserState(),
        checkAuth.fulfilled(user, 'req', undefined),
      );

      expect(saveToken).not.toHaveBeenCalled();
      expect(state.user).toBe(user);
      expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
    });

    it('sets NoAuth on rejected', () => {
      const state = userReducer(
        makeUserState(),
        checkAuth.rejected(null, 'req', undefined, faker.lorem.sentence()),
      );

      expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });
  });

  describe('login', () => {
    const credentials = { email: faker.internet.email(), password: faker.internet.password() };

    it('authorizes without side effects on fulfilled', () => {
      const user = makeAuthInfo();
      const state = userReducer(
        makeUserState(),
        login.fulfilled(user, 'req', credentials),
      );

      expect(saveToken).not.toHaveBeenCalled();
      expect(state.user).toBe(user);
      expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
    });

    it('sets NoAuth on rejected', () => {
      const state = userReducer(
        makeUserState(),
        login.rejected(null, 'req', credentials, faker.lorem.sentence()),
      );

      expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });
  });

  describe('logout', () => {
    it('clears the session without side effects on fulfilled', () => {
      const state = userReducer(
        makeUserState({
          authorizationStatus: AuthorizationStatus.Auth,
          user: makeAuthInfo(),
        }),
        logout.fulfilled(undefined, 'req', undefined),
      );

      expect(dropToken).not.toHaveBeenCalled();
      expect(state.user).toBeNull();
      expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });
  });
});
