const steps = [
  {
    title: 'Your air fryer',
    detail: 'Pick your model or enter the drawer size, so we know how much room there is.',
  },
  {
    title: 'Your tin',
    detail: 'Tell us the tin you have, or we’ll suggest one that fits and where to buy it.',
  },
  {
    title: 'Your recipe',
    detail: 'Type in the ingredients, the tin and the oven settings. Ounces, inches, °F and gas marks are fine.',
  },
  {
    title: 'Your recipe card',
    detail: 'Whole eggs, a starting time and temperature, when to check, and how to tell it’s done.',
  },
];

export function HomeScreen({ onStart, onCheesecake }: { onStart: () => void; onCheesecake: () => void }) {
  return (
    <>
      <h1>Small cakes, baked in your air fryer</h1>
      <p className="lede">
        Bring a recipe you love. We’ll scale it to a small tin and give you a starting time and temperature
        you can trust.
      </p>
      <p className="principle">
        Experiment with the <mark>flavours</mark>, not the baking.
      </p>
      <div className="actions">
        <button type="button" className="button" onClick={onStart}>
          Start
        </button>
      </div>

      <section aria-labelledby="bonus-heading" className="bonus">
        <p className="step-count">Bonus recipe</p>
        <h2 id="bonus-heading">Small Basque cheesecake</h2>
        <p>
          A burnt-top cheesecake for a 15cm tin, tested in an air fryer at 200°C. Creamy in the middle, dark and
          crackly on top.
        </p>
        <button type="button" className="button button--secondary" onClick={onCheesecake}>
          Make the cheesecake
        </button>
      </section>

      <section aria-labelledby="how-heading">
        <h2 id="how-heading">How it works</h2>
        <ol className="steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
