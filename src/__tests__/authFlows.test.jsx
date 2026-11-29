import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import * as productService from '../services/productService';
import { loginAsTestUser, createAccount, TEST_USER } from './authHelpers';

const cartItem = {
  variantId: 1001,
  handle: 'halo-zip-up',
  title: 'Halo Zip Up',
  variantTitle: 'Black / M',
  price: 135,
  image: '',
  quantity: 2
};

function visit(path) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

describe('authentication flows (full app)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(productService, 'getProducts').mockResolvedValue([]);
  });

  it('sends guests from a protected page to login', async () => {
    visit('/account');
    expect(await screen.findByRole('heading', { name: 'Log In' })).toBeInTheDocument();
    expect(screen.getByText('Please log in to continue.')).toBeInTheDocument();
  });

  it('shows Log In in the header for guests', async () => {
    visit('/');
    expect(await screen.findByRole('link', { name: 'Log In' })).toBeInTheDocument();
  });

  it('shows validation errors on an empty login form', async () => {
    const user = userEvent.setup();
    visit('/login');
    await user.click(await screen.findByRole('button', { name: 'Log In' }));
    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
  });

  it('shows an error for wrong credentials', async () => {
    const user = userEvent.setup();
    await createAccount();
    visit('/login');
    await user.type(await screen.findByLabelText('Email'), TEST_USER.email);
    await user.type(screen.getByLabelText('Password'), 'wrongpass1');
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  it('logs in and returns the user to the page they wanted', async () => {
    const user = userEvent.setup();
    await createAccount();
    sessionStorage.setItem('ds-cart', JSON.stringify([cartItem]));
    visit('/checkout');
    await user.type(await screen.findByLabelText('Email'), TEST_USER.email);
    await user.type(screen.getByLabelText('Password'), TEST_USER.password);
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    expect(screen.getByTestId('greeting')).toHaveTextContent('Hi, Spencer');
  });

  it('includes a CSRF token in the login form', async () => {
    visit('/login');
    const field = await screen.findByTestId('csrf-token');
    expect(field.value).toMatch(/^[0-9a-f]{64}$/);
  });

  it('registers a new account with validation', async () => {
    const user = userEvent.setup();
    visit('/register');
    await user.type(await screen.findByLabelText('Name'), 'Spencer Utomi');
    await user.type(screen.getByLabelText('Email'), 'new@example.com');
    await user.type(screen.getByLabelText('Password'), 'saints2027');
    await user.type(screen.getByLabelText('Confirm Password'), 'different1');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Confirm Password'));
    await user.type(screen.getByLabelText('Confirm Password'), 'saints2027');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByRole('heading', { name: 'My Account' })).toBeInTheDocument();
    expect(screen.getByText('new@example.com')).toBeInTheDocument();
  });

  it('blocks registering the same email twice', async () => {
    const user = userEvent.setup();
    await createAccount();
    visit('/register');
    await user.type(await screen.findByLabelText('Name'), 'Someone Else');
    await user.type(screen.getByLabelText('Email'), TEST_USER.email);
    await user.type(screen.getByLabelText('Password'), 'saints2027');
    await user.type(screen.getByLabelText('Confirm Password'), 'saints2027');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });

  it('redirects logged-in users away from the login page', async () => {
    await loginAsTestUser();
    visit('/login');
    expect(await screen.findByRole('heading', { name: 'My Account' })).toBeInTheDocument();
  });

  it('logs out, clears the token, and blocks the account page again', async () => {
    const user = userEvent.setup();
    await loginAsTestUser();
    visit('/account');
    await user.click(await screen.findByRole('button', { name: 'Log Out' }));
    expect(await screen.findByText('You have been logged out.')).toBeInTheDocument();
    expect(sessionStorage.getItem('ds-session')).toBeNull();
    expect(screen.getByRole('link', { name: 'Log In' })).toBeInTheDocument();
  });

  it('renders a malicious name as plain text, never as HTML', async () => {
    await loginAsTestUser({ name: 'Spencer' });
    // Simulate bad data already in storage (bypassing the sanitizer)
    const users = JSON.parse(localStorage.getItem('ds-users'));
    users[TEST_USER.email].name = '<img src=x onerror="window.hacked=true">';
    localStorage.setItem('ds-users', JSON.stringify(users));
    visit('/account');
    await screen.findByRole('heading', { name: 'My Account' });
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(window.hacked).toBeUndefined();
  });
});

describe('checkout (protected)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(productService, 'getProducts').mockResolvedValue([]);
  });

  it('sends an empty cart back to the cart page', async () => {
    await loginAsTestUser();
    visit('/checkout');
    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('validates the shipping form', async () => {
    const user = userEvent.setup();
    await loginAsTestUser();
    sessionStorage.setItem('ds-cart', JSON.stringify([cartItem]));
    visit('/checkout');
    await user.click(await screen.findByRole('button', { name: /Place Order/ }));
    expect(screen.getByText('Address is required.')).toBeInTheDocument();
    expect(screen.getByText('City is required.')).toBeInTheDocument();
    expect(screen.getByText('ZIP / postal code is required.')).toBeInTheDocument();
  });

  it('places an order, clears the cart, and shows it in order history', async () => {
    const user = userEvent.setup();
    await loginAsTestUser();
    sessionStorage.setItem('ds-cart', JSON.stringify([cartItem]));
    visit('/checkout');
    expect(await screen.findByTestId('checkout-subtotal')).toHaveTextContent('$270.00');

    await user.type(screen.getByLabelText('Street Address'), '123 Main St <script>bad()</script>');
    await user.type(screen.getByLabelText('City'), 'Buffalo');
    await user.type(screen.getByLabelText('ZIP / Postal Code'), '14225');
    await user.click(screen.getByRole('button', { name: /Place Order/ }));

    expect(await screen.findByText(/Thanks for your order!/)).toBeInTheDocument();
    expect(await screen.findByText(/2 × Halo Zip Up/)).toBeInTheDocument();
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('0');

    const saved = JSON.parse(localStorage.getItem('ds-orders'))[TEST_USER.email][0];
    expect(saved.shipping.address).toBe('123 Main St bad()');
  });

  it('shows the cart Checkout link to guests and asks them to log in', async () => {
    const user = userEvent.setup();
    sessionStorage.setItem('ds-cart', JSON.stringify([cartItem]));
    visit('/cart');
    await user.click(await screen.findByRole('link', { name: 'Checkout' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Log In' })).toBeInTheDocument());
  });
});
