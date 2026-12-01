import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import App from './App';

describe('App shell', () => {
  it('shows the main heading and the four journey steps', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /small cakes, baked in your air fryer/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<App />);
    // jsdom can't render colours, so contrast is checked in a real browser instead.
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
