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

describe('Hero with video', () => {
  it('renders a muted, looping background video', () => {
    renderWithProviders(
      <Hero title="Different Saints" subtitle="Wear the proof." ctaText="Shop" ctaLink="/shop" video="/hero.mp4" poster="/hero-poster.jpg" />
    );
    const video = screen.getByTestId('hero-video');
    expect(video).toHaveAttribute('src', '/hero.mp4');
    expect(video).toHaveAttribute('poster', '/hero-poster.jpg');
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute('loop');
    // Title is still there for screen readers
    expect(screen.getByRole('heading', { name: 'Different Saints' })).toBeInTheDocument();
  });
});
