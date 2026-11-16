import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import Hero from '../components/Hero';
import { renderWithProviders } from './testUtils';

describe('Hero', () => {
  it('renders the title, subtitle, and button link', () => {
    renderWithProviders(<Hero title="Different Saints" subtitle="Wear the proof." ctaText="Shop" ctaLink="/shop" />);
    expect(screen.getByRole('heading', { name: 'Different Saints' })).toBeInTheDocument();
    expect(screen.getByText('Wear the proof.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop' })).toHaveAttribute('href', '/shop');
  });

  it('uses the background image when one is passed', () => {
    renderWithProviders(<Hero title="DS" subtitle="" ctaText="Shop" ctaLink="/shop" image="/hero.jpg" />);
    expect(screen.getByTestId('hero').style.backgroundImage).toContain('/hero.jpg');
  });
});
