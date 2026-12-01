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
    expect(screen.getByRole('heading', { level: 1, name: /your recipe/i })).toHaveFocus();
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
    expect(screen.getByRole('heading', { level: 1, name: /your recipe/i })).toBeInTheDocument();
  });
});

describe('Recipe flow', () => {
  const parsed = {
    isRecipe: true,
    title: 'Victoria sponge',
    ingredients: [
      { name: 'butter', quantity: 225, unit: 'g', originalText: '225g butter' },
      { name: 'caster sugar', quantity: 225, unit: 'g', originalText: '225g caster sugar' },
      { name: 'eggs', quantity: 4, unit: 'egg', originalText: '4 eggs' },
      { name: 'self-raising flour', quantity: 225, unit: 'g', originalText: '225g SR flour' },
      { name: 'icing sugar, to dust', quantity: null, unit: null, originalText: 'icing sugar, to dust' },
    ],
    sourceTin: { shape: 'round', diameterCm: 20, sideCm: null, lengthCm: null, widthCm: null, count: 1 },
    eggSize: 'medium',
    fanOvenTemperatureC: 160,
    bakeMinutes: 25,
    method: ['Cream the butter and sugar.'],
    conversions: ['Converted 8oz to 225g'],
  };

  afterEach(() => vi.unstubAllGlobals());

  async function goToRecipe() {
    render(<App />);
    click(/start/i);
    choose(/choose my model/i);
    choose(/ninja double stack pro/i);
    click(/continue/i);
    choose(/yes, i have a tin/i);
    choose(/^round$/i);
    type(/diameter/i, '15');
    type(/depth/i, '7');
    click(/check it fits/i);
    click(/continue/i);
  }

  it('reads a pasted recipe, lets the baker check it, then scales it', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, recipe: parsed })));
    vi.stubGlobal('fetch', fetchMock);
    await goToRecipe();

    choose(/paste the recipe/i);
    type(/^recipe$/i, '225g butter, 225g caster sugar, 4 eggs, 225g SR flour. 20cm tin.');
    click(/read my recipe/i);

    expect(await screen.findByRole('heading', { level: 1, name: /check the ingredients/i })).toBeInTheDocument();
    expect(JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)).toMatchObject({ kind: 'text' });
    expect(screen.getByText('Converted 8oz to 225g')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /amount of butter/i })).toHaveValue('225');

    // The baker corrects a misread amount, and the oven settings are filled in from the recipe.
    type(/amount of self-raising flour/i, '225');
    // Both tins are summarised, not asked for again.
    expect(screen.getByText('15cm (6in) round, from step 2')).toBeInTheDocument();
    expect(screen.getByText('One 20cm (8in) round tin')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /diameter/i })).not.toBeInTheDocument();
    // Air fryer settings are suggested: 160°C fan − 20 = 140°C, 25 − 10 = 15 minutes.
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('140');
    expect(screen.getByRole('textbox', { name: /air fryer time/i })).toHaveValue('15');
    expect(screen.getByText(/the recipe says 160°c fan, so we suggest 140°c/i)).toBeInTheDocument();
    click(/scale my recipe/i);

    expect(screen.getByRole('heading', { level: 1, name: /victoria sponge/i })).toBeInTheDocument();
    // 160°C fan → 140°C; 25 minutes → 15, check from 10.
    expect(screen.getByText(/air fryer 140°c · 15 min/i)).toBeInTheDocument();
    expect(screen.getByText('10 minutes')).toBeInTheDocument();
    expect(screen.getByText('Cream the butter and sugar.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save as image/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print/i })).toBeInTheDocument();
    type(/what worked in your air fryer/i, 'Done at 14 minutes');
    expect(screen.getByText('Done at 14 minutes', { selector: '.notes-print' })).toBeInTheDocument();
    expect(screen.getByText('2 large eggs').closest('li')).toHaveTextContent(/^2 large eggs$/);
    expect(screen.getAllByText('130g')).toHaveLength(3);
    expect(screen.getByText('icing sugar, to dust')).toBeInTheDocument();

    // Choosing medium eggs rescales the recipe.
    choose(/^medium$/i);
    expect(screen.getByText('2 medium eggs')).toBeInTheDocument();
  });

  it('uses the baker’s own air fryer settings and recipe tin when they change them', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: true, recipe: parsed }))));
    await goToRecipe();
    choose(/paste the recipe/i);
    type(/^recipe$/i, '225g butter, 225g caster sugar, 4 eggs, 225g SR flour.');
    click(/read my recipe/i);
    await screen.findByRole('heading', { level: 1, name: /check the ingredients/i });
    type(/air fryer temperature/i, '135');
    type(/air fryer time/i, '18');
    click(/change the recipe’s tin/i);
    type(/number of tins/i, '2');
    expect(screen.getByText('2 × 20cm (8in) round tins')).toBeInTheDocument();
    click(/scale my recipe/i);
    expect(screen.getByText(/air fryer 135°c · 18 min/i)).toBeInTheDocument();
    expect(screen.getByText('13 minutes')).toBeInTheDocument();
  });

  it('asks for settings the recipe didn’t give', async () => {
    const noOven = { ...parsed, fanOvenTemperatureC: null, bakeMinutes: null };
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: true, recipe: noOven }))));
    await goToRecipe();
    choose(/paste the recipe/i);
    type(/^recipe$/i, '225g butter, 225g caster sugar, 4 eggs, 225g SR flour.');
    click(/read my recipe/i);
    await screen.findByRole('heading', { level: 1, name: /check the ingredients/i });
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveAccessibleDescription(
      /fan oven temperature minus 20°c/i,
    );
  });

  it('shows the reader’s message when it can’t read a recipe', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ ok: false, message: 'That website didn’t let us read the recipe.' }))),
    );
    await goToRecipe();
    choose(/website link/i);
    type(/web address/i, 'https://example.co.uk/cake');
    click(/read my recipe/i);
    expect(await screen.findByText('That website didn’t let us read the recipe.')).toBeInTheDocument();
  });

  it('checks the input before sending anything', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await goToRecipe();
    choose(/website link/i);
    type(/web address/i, 'cake');
    click(/read my recipe/i);
    expect(screen.getByRole('textbox', { name: /web address/i })).toHaveAccessibleDescription(/https:\/\//);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('flags missing amounts on the check screen', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: true, recipe: parsed }))));
    await goToRecipe();
    choose(/paste the recipe/i);
    type(/^recipe$/i, '225g butter, 225g caster sugar, 4 eggs, 225g SR flour.');
    click(/read my recipe/i);
    await screen.findByRole('heading', { level: 1, name: /check the ingredients/i });
    type(/amount of butter/i, '');
    type(/air fryer time/i, '');
    click(/scale my recipe/i);
    expect(screen.getByRole('textbox', { name: /amount of butter/i })).toHaveAccessibleDescription(/enter an amount/i);
    expect(screen.getByRole('textbox', { name: /air fryer time/i })).toHaveAccessibleDescription(/in minutes/i);
    await expectAccessible(document.body);
  });
});

describe('Remembering answers', () => {
  it('keeps the air fryer and tin when the baker goes back', () => {
    render(<App />);
    click(/start/i);
    choose(/enter measurements/i);
    type(/width/i, '18');
    type(/length/i, '21.5');
    type(/height/i, '12.5');
    click(/continue/i);
    choose(/yes, i have a tin/i);
    choose(/^round$/i);
    type(/diameter/i, '15');
    type(/depth/i, '7');
    click(/check it fits/i);
    click(/continue/i);

    click(/back/i);
    expect(screen.getByRole('heading', { level: 1, name: /your tin/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /diameter/i })).toHaveValue('15');
    expect(screen.getByRole('status')).toHaveTextContent(/your tin fits/i);

    click(/back/i);
    expect(screen.getByRole('textbox', { name: /length/i })).toHaveValue('21.5');
  });
});

describe('Bonus cheesecake', () => {
  it('opens from the start page and checks it fits the Double Stack', async () => {
    const { container } = render(<App />);
    click(/make the cheesecake/i);
    expect(screen.getByText('Bonus recipe')).toBeInTheDocument();
    choose(/choose my model/i);
    choose(/ninja double stack pro/i);
    click(/continue/i);

    expect(screen.getByRole('heading', { level: 1, name: /small basque cheesecake/i })).toHaveFocus();
    expect(screen.getByText(/fits your air fryer/i)).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('medium eggs')).toBeInTheDocument();
    expect(screen.getByText(/very dark and cracked/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save as image/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ravneet gill/i })).toHaveAttribute(
      'href',
      'https://www.theguardian.com/food/2025/mar/03/ravneet-gills-recipe-for-basque-cheesecake',
    );
    await expectAccessible(container);
  });

  it('warns when the drawer is too low for the cheesecake to rise', () => {
    render(<App />);
    click(/make the cheesecake/i);
    choose(/enter measurements/i);
    type(/width/i, '20');
    type(/length/i, '20');
    type(/height/i, '9');
    click(/continue/i);
    expect(screen.getByText(/may not fit/i)).toBeInTheDocument();
    expect(screen.getByText(/needs about 10.5cm of height/i)).toBeInTheDocument();
  });

  it('skips the air fryer step when it’s already known', () => {
    render(<App />);
    click(/start/i);
    choose(/choose my model/i);
    choose(/ninja double stack pro/i);
    click(/continue/i);
    click(/back/i);
    click(/back/i);
    click(/make the cheesecake/i);
    expect(screen.getByRole('heading', { level: 1, name: /small basque cheesecake/i })).toBeInTheDocument();
  });
});
