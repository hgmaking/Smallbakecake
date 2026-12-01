import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import App from './App';

// jsdom can't render colours, so contrast is checked in a real browser instead.
async function expectAccessible(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const choose = (name: RegExp) => fireEvent.click(screen.getByRole('radio', { name }));
const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value } });

describe('Home', () => {
  it('shows the main heading and the four journey steps', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /small cakes, baked in your air fryer/i })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
    await expectAccessible(container);
  });
});

describe('Air fryer and tin flow', () => {
  it('chooses the Double Stack, checks a 15cm tin and reaches the recipe step', async () => {
    const { container } = render(<App />);
    click(/start/i);
    expect(screen.getByRole('heading', { level: 1, name: /your air fryer/i })).toHaveFocus();

    choose(/choose my model/i);
    choose(/ninja double stack pro/i);
    await expectAccessible(container);
    click(/continue/i);

    expect(screen.getByRole('heading', { level: 1, name: /your tin/i })).toBeInTheDocument();
    expect(screen.getByText(/18 × 21.5cm and 12.5cm high/)).toBeInTheDocument();
    choose(/yes, i have a tin/i);
    choose(/^round$/i);
    type(/diameter/i, '15');
    type(/depth/i, '7');
    click(/check it fits/i);
    expect(screen.getByRole('status')).toHaveTextContent(/your tin fits/i);
    await expectAccessible(container);

    click(/continue/i);
    expect(screen.getByRole('heading', { level: 1, name: /your recipe/i })).toBeInTheDocument();
    expect(screen.getByText(/15cm \(6in\) round/)).toBeInTheDocument();
  });

  it('accepts measurements in inches', () => {
    render(<App />);
    click(/start/i);
    choose(/enter measurements/i);
    choose(/inches/i);
    type(/width/i, '7');
    type(/length/i, '8.5');
    type(/height/i, '5');
    click(/continue/i);
    // 7in = 17.8cm, 8.5in = 21.6cm, 5in = 12.7cm
    expect(screen.getByText(/17.8 × 21.6cm and 12.7cm high/)).toBeInTheDocument();
  });

  it('explains what is wrong when a measurement is missing', async () => {
    const { container } = render(<App />);
    click(/start/i);
    choose(/enter measurements/i);
    type(/width/i, '18');
    type(/length/i, 'abc');
    click(/continue/i);
    expect(screen.getByRole('textbox', { name: /length/i })).toHaveAccessibleDescription(
      /enter the length as a number/i,
    );
    expect(screen.getByRole('textbox', { name: /height/i })).toHaveAttribute('aria-invalid', 'true');
    await expectAccessible(container);
  });

  it('says when a tin is too wide and too deep', () => {
    render(<App />);
    click(/start/i);
    choose(/choose my model/i);
    choose(/ninja double stack pro/i);
    click(/continue/i);
    choose(/yes, i have a tin/i);
    choose(/^round$/i);
    type(/diameter/i, '20');
    type(/depth/i, '11');
    click(/check it fits/i);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(/won’t fit/i);
    expect(status).toHaveTextContent(/too wide/i);
    expect(status).toHaveTextContent(/too deep/i);
  });

  it('suggests tins with shop links when the baker needs one', async () => {
    const { container } = render(<App />);
    click(/start/i);
    choose(/choose my model/i);
    choose(/ninja double stack pro/i);
    click(/continue/i);
    choose(/no, suggest one/i);

    expect(screen.getByRole('heading', { level: 3, name: /15cm \(6in\) round/i })).toBeInTheDocument();
    const lakeland = screen.getAllByRole('link', { name: /lakeland/i })[0];
    expect(lakeland).toHaveAttribute('href', 'https://www.lakeland.co.uk/search?q=15cm+round+deep+cake+tin');
    expect(lakeland).toHaveAttribute('target', '_blank');
    await expectAccessible(container);

    click(/use this size\s*: 1lb loaf tin/i);
    expect(screen.getByText(/1lb loaf tin \(about 17 × 10.5cm\) \(to buy\)/i)).toBeInTheDocument();
  });
});
