import { beforeEach, describe, expect, it, vi } from 'vitest';
import faker from 'faker';

vi.mock('../api', () => ({
  saveToken: vi.fn(),
  dropToken: vi.fn(),
  createAPI: vi.fn(),
}));

import { dropToken, saveToken } from '../api';
import { AuthorizationStatus } from '../const';
import type { AuthInfoResponse } from '../types/server';
import { makeUserState } from '../test/store';
import { checkAuth, login, logout } from './api-actions';
import { setAuthorizationStatus, setUser, userReducer } from './user-slice';

const makeAuthInfo = (): AuthInfoResponse => ({
  email: faker.internet.email(),
  name: faker.name.findName(),
  avatarUrl: faker.image.imageUrl(),
  isPro: faker.datatype.boolean(),
  token: faker.datatype.uuid(),
});

describe('userReducer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the initial state', () => {
    const state = userReducer(undefined, { type: '@@INIT' });

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    expect(state.user).toBeNull();
  });

  it('handles setAuthorizationStatus', () => {
    const state = userReducer(
      makeUserState(),
      setAuthorizationStatus(AuthorizationStatus.Auth),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
  });

  it('handles setUser', () => {
    const user = makeAuthInfo();
    const state = userReducer(makeUserState(), setUser(user));

    expect(state.user).toBe(user);
  });

  it('resets user to null with setUser(null)', () => {
    const state = userReducer(makeUserState({ user: makeAuthInfo() }), setUser(null));

    expect(state.user).toBeNull();
  });

  describe('checkAuth', () => {
    it('saves the token and authorizes on fulfilled', () => {
      const user = makeAuthInfo();
      const state = userReducer(
        makeUserState(),
        checkAuth.fulfilled(user, 'req', undefined),
      );

      expect(saveToken).toHaveBeenCalledWith(user.token);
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

    it('saves the token and authorizes on fulfilled', () => {
      const user = makeAuthInfo();
      const state = userReducer(
        makeUserState(),
        login.fulfilled(user, 'req', credentials),
      );

      expect(saveToken).toHaveBeenCalledWith(user.token);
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
    it('drops the token and clears the session on fulfilled', () => {
      const state = userReducer(
        makeUserState({
          authorizationStatus: AuthorizationStatus.Auth,
          user: makeAuthInfo(),
        }),
        logout.fulfilled(undefined, 'req', undefined),
      );

      expect(dropToken).toHaveBeenCalled();
      expect(state.user).toBeNull();
      expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    });
  });
});
