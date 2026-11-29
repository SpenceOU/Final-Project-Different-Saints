import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth, SESSION_KEY } from '../contexts/AuthContext';
import { createToken } from '../utils/jwt';
import { getCsrfToken } from '../utils/csrf';
import { config } from '../config/env';
import { loginAsTestUser, createAccount, TEST_USER } from './authHelpers';

function AuthStatus() {
  const { user, isAuthenticated, initializing, notice, login, logout } = useAuth();
  if (initializing) return <p>checking</p>;
  return (
    <div>
      <p data-testid="status">{isAuthenticated ? `in:${user.name}` : 'out'}</p>
      <p data-testid="notice">{notice}</p>
      <button onClick={() => login({ email: TEST_USER.email, password: TEST_USER.password, csrfToken: getCsrfToken() })}>
        login
      </button>
      <button onClick={() => logout('bye')}>logout</button>
    </div>
  );
}

const renderStatus = () =>
  render(
    <AuthProvider>
      <AuthStatus />
    </AuthProvider>
  );

describe('AuthContext', () => {
  it('starts logged out when there is no session', async () => {
    renderStatus();
    expect(await screen.findByTestId('status')).toHaveTextContent('out');
  });

  it('logs in, saves the token to sessionStorage (not localStorage), and logs out', async () => {
    const user = userEvent.setup();
    await createAccount();
    renderStatus();
    await user.click(await screen.findByText('login'));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('in:Spencer Utomi'));
    expect(sessionStorage.getItem(SESSION_KEY)).toBeTruthy();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();

    await user.click(screen.getByText('logout'));
    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(screen.getByTestId('notice')).toHaveTextContent('bye');
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('restores a valid session after a page refresh', async () => {
    await loginAsTestUser();
    renderStatus();
    expect(await screen.findByTestId('status')).toHaveTextContent('in:Spencer Utomi');
  });

  it('does not restore an expired session', async () => {
    await loginAsTestUser();
    const expired = await createToken({ sub: TEST_USER.email }, config.mockAuthKey, -5);
    sessionStorage.setItem(SESSION_KEY, expired);
    renderStatus();
    expect(await screen.findByTestId('status')).toHaveTextContent('out');
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('does not restore a tampered token', async () => {
    const { token } = await loginAsTestUser();
    sessionStorage.setItem(SESSION_KEY, `${token}tampered`);
    renderStatus();
    expect(await screen.findByTestId('status')).toHaveTextContent('out');
  });

  it('logs the user out automatically when the token expires', async () => {
    await loginAsTestUser();
    const shortLived = await createToken({ sub: TEST_USER.email, name: TEST_USER.name }, config.mockAuthKey, 1);
    sessionStorage.setItem(SESSION_KEY, shortLived);
    renderStatus();
    expect(await screen.findByTestId('status')).toHaveTextContent('in:Spencer Utomi');
    await act(() => new Promise((resolve) => setTimeout(resolve, 1100)));
    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(screen.getByTestId('notice')).toHaveTextContent('Your session expired');
  });

  it('throws a helpful error when used outside the provider', () => {
    const spy = () => render(<AuthStatus />);
    expect(spy).toThrow('useAuth must be used inside an AuthProvider');
  });
});
