import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('App shell', () => {
  it('renders one h1 inside the main landmark', () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 1, name: /lab 5/i }),
    ).toBeTruthy();
  });
});