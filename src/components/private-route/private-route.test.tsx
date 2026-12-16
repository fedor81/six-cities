import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';

import { AppRoute, AuthorizationStatus } from '../../const';
import { renderWithProviders, createTestStore, makeRootState } from '../../test';
import PrivateRoute from './private-route';

function renderPrivateRoute(
  status: AuthorizationStatus,
  redirectTo?: AppRoute,
) {
  const store = createTestStore({
    preloadedState: makeRootState({
      user: { authorizationStatus: status },
    }),
  });

  return renderWithProviders(
    <Routes>
      <Route
        path="/private"
        element={
          <PrivateRoute redirectTo={redirectTo}>
            <div>private content</div>
          </PrivateRoute>
        }
      />
      <Route path={AppRoute.Login} element={<div>login page</div>} />
      <Route path={AppRoute.NotFound} element={<div>not found page</div>} />
    </Routes>,
    { route: '/private', store },
  );
}

describe('PrivateRoute', () => {
  it('renders the children for an authorized user', () => {
    renderPrivateRoute(AuthorizationStatus.Auth);

    expect(screen.getByText('private content')).toBeInTheDocument();
  });

  it('redirects a guest to the login page by default', () => {
    renderPrivateRoute(AuthorizationStatus.NoAuth);

    expect(screen.getByText('login page')).toBeInTheDocument();
    expect(screen.queryByText('private content')).not.toBeInTheDocument();
  });

  it('redirects to a custom route', () => {
    renderPrivateRoute(AuthorizationStatus.NoAuth, AppRoute.NotFound);

    expect(screen.getByText('not found page')).toBeInTheDocument();
  });

  it('renders nothing while the authorization status is unknown', () => {
    const { container } = renderPrivateRoute(AuthorizationStatus.Unknown);

    expect(screen.queryByText('private content')).not.toBeInTheDocument();
    expect(screen.queryByText('login page')).not.toBeInTheDocument();
    expect(container).toBeEmptyDOMElement();
  });
});
