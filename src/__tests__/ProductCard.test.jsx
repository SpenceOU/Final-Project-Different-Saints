import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import ProductCard from '../components/ProductCard';
import { renderWithProviders } from './testUtils';

const product = {
  id: 1,
  handle: 'halo-zip-up',
  title: 'Halo Zip Up',
  price: 135,
  images: ['halo.jpg'],
  available: true
};

describe('ProductCard', () => {
  it('shows the title, price, and image', () => {
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByText('Halo Zip Up')).toBeInTheDocument();
    expect(screen.getByText('$135.00')).toBeInTheDocument();
    expect(screen.getByAltText('Halo Zip Up')).toHaveAttribute('src', 'halo.jpg');
  });

  it('links to the product details page', () => {
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/shop/halo-zip-up');
  });

  it('shows a Sold Out tag when unavailable', () => {
    renderWithProviders(<ProductCard product={{ ...product, available: false }} />);
    expect(screen.getByText('Sold Out')).toBeInTheDocument();
  });
});
