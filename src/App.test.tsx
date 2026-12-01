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
  const select = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByRole('combobox', { name: label }), { target: { value } });

  function goToRecipe() {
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

  /** A Victoria sponge, typed in as the recipe gives it. */
  function typeVictoriaSponge({ imperial = false } = {}) {
    type(/recipe name/i, 'Victoria sponge');
    const weight = imperial ? '8' : '225';
    const unit = imperial ? 'oz' : 'g';
    type(/^ingredient 1$/i, 'butter');
    type(/amount of butter/i, weight);
    select(/unit for butter/i, unit);
    type(/^ingredient 2$/i, 'caster sugar');
    type(/amount of caster sugar/i, weight);
    select(/unit for caster sugar/i, unit);
    type(/^ingredient 3$/i, 'eggs');
    type(/amount of eggs/i, '4');
    type(/^ingredient 4$/i, 'self-raising flour');
    type(/amount of self-raising flour/i, weight);
    select(/unit for self-raising flour/i, unit);
    click(/add an ingredient/i);
    type(/^ingredient 5$/i, 'icing sugar, to dust');
    select(/unit for icing sugar/i, 'none');
    choose(/^round$/i);
    if (imperial) choose(/^inches$/i);
    type(/diameter/i, imperial ? '8' : '20');
    choose(/^medium$/i);
  }

  it('lets the baker type in a recipe, suggests air fryer settings, then scales it', async () => {
    goToRecipe();
    expect(screen.getByRole('heading', { level: 1, name: /your recipe/i })).toHaveFocus();
    typeVictoriaSponge();
    expect(screen.getByText('One 20cm (8in) round tin')).toBeInTheDocument();
    type(/oven temperature/i, '180');
    select(/temperature scale/i, 'conventional');
    type(/baking time/i, '25');
    type(/method/i, 'Cream the butter and sugar.\n\nBeat in the eggs.');

    // 180°C conventional = 160°C fan − 20 = 140°C; 25 − 10 = 15 minutes.
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('140');
    expect(screen.getByRole('textbox', { name: /air fryer time/i })).toHaveValue('15');
    expect(screen.getByText(/that’s 160°c in a fan oven, so we suggest 140°c/i)).toBeInTheDocument();
    await expectAccessible(document.body);
    click(/scale my recipe/i);

    expect(screen.getByRole('heading', { level: 1, name: /victoria sponge/i })).toBeInTheDocument();
    expect(screen.getByText(/air fryer 140°c · 15 min/i)).toBeInTheDocument();
    expect(screen.getByText('10 minutes')).toBeInTheDocument();
    expect(screen.getByText('Cream the butter and sugar.')).toBeInTheDocument();
    expect(screen.getByText('Beat in the eggs.')).toBeInTheDocument();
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

  it('splits a pasted ingredient list into rows and marks what needs checking', async () => {
    goToRecipe();
    const list = '225g (8oz) butter, softened\n225g/8oz caster sugar\n4 large eggs\n1 cup self-raising flour\nicing sugar, to dust';
    fireEvent.paste(screen.getByRole('textbox', { name: /paste the ingredient list/i }), {
      clipboardData: { getData: () => list },
    });

    expect(screen.getByText(/we found 5 ingredients\. 1 needs checking/i)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^ingredient 1$/i })).toHaveValue('butter, softened');
    expect(screen.getByRole('textbox', { name: /amount of butter/i })).toHaveValue('225');
    expect(screen.getByRole('combobox', { name: /unit for eggs/i })).toHaveValue('egg');
    expect(screen.getByRole('radio', { name: /^large$/i })).toBeChecked();
    expect(screen.getByText(/cups aren’t used here/i)).toBeInTheDocument();
    await expectAccessible(document.body);

    // Fixing the cups row clears the mark.
    type(/^ingredient 4$/i, 'self-raising flour');
    type(/amount of self-raising flour/i, '225');
    expect(screen.queryByText(/cups aren’t used here/i)).not.toBeInTheDocument();

    choose(/^round$/i);
    type(/diameter/i, '20');
    type(/oven temperature/i, '160');
    type(/baking time/i, '25');
    click(/scale my recipe/i);
    expect(screen.getAllByText('130g')).toHaveLength(3);
    expect(screen.getByText('icing sugar, to dust')).toBeInTheDocument();
  });

  it('converts ounces, inches and gas marks', () => {
    goToRecipe();
    typeVictoriaSponge({ imperial: true });
    expect(screen.getByText('One 20.5cm (8in) round tin')).toBeInTheDocument();
    type(/oven temperature/i, '4');
    select(/temperature scale/i, 'gas');
    type(/baking time/i, '25');
    // Gas 4 = 180°C = 160°C fan.
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('140');
    click(/scale my recipe/i);
    // 8oz = 226.8g, scaled down with the whole eggs to about 131g, rounded to 130g.
    // (Left as 8g, it would show about 5g.)
    expect(screen.getByText('2 large eggs')).toBeInTheDocument();
    expect(screen.getAllByText('130g')).toHaveLength(3);
  });

  it('doesn’t suggest a setting from an oven temperature on the wrong scale', () => {
    goToRecipe();
    type(/oven temperature/i, '350');
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveAccessibleDescription(
      /check the scale/i,
    );
    select(/temperature scale/i, 'fahrenheit');
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('135');
  });

  it('uses the baker’s own air fryer settings and recipe tins when they change them', () => {
    goToRecipe();
    typeVictoriaSponge();
    type(/oven temperature/i, '160');
    type(/baking time/i, '25');
    type(/air fryer temperature/i, '135');
    type(/air fryer time/i, '18');
    type(/number of tins/i, '2');
    expect(screen.getByText('2 × 20cm (8in) round tins')).toBeInTheDocument();
    // Changing the oven settings afterwards doesn't overwrite the baker's own numbers.
    type(/oven temperature/i, '170');
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveValue('135');
    click(/scale my recipe/i);
    expect(screen.getByText(/air fryer 135°c · 18 min/i)).toBeInTheDocument();
    expect(screen.getByText('13 minutes')).toBeInTheDocument();
  });

  it('explains what is missing', async () => {
    goToRecipe();
    type(/^ingredient 1$/i, 'butter');
    click(/scale my recipe/i);
    expect(screen.getByRole('textbox', { name: /amount of butter/i })).toHaveAccessibleDescription(/enter an amount/i);
    expect(screen.getByRole('group', { name: /shape/i })).toHaveAccessibleDescription(/choose the shape/i);
    expect(screen.getByRole('textbox', { name: /air fryer temperature/i })).toHaveAccessibleDescription(
      /fan oven temperature minus 20°c/i,
    );
    expect(screen.getByRole('textbox', { name: /air fryer time/i })).toHaveAccessibleDescription(/in minutes/i);
    await expectAccessible(document.body);
  });

  it('keeps what the baker typed when they go back', () => {
    goToRecipe();
    typeVictoriaSponge();
    type(/oven temperature/i, '160');
    type(/baking time/i, '25');
    click(/scale my recipe/i);
    click(/back/i);
    expect(screen.getByRole('textbox', { name: /amount of butter/i })).toHaveValue('225');
    click(/back/i);
    click(/continue/i);
    expect(screen.getByRole('textbox', { name: /recipe name/i })).toHaveValue('Victoria sponge');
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
