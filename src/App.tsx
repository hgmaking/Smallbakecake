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
    detail: 'Paste it, share a link or take a photo. You check the ingredients before we scale them.',
  },
  {
    title: 'Your recipe card',
    detail: 'Whole eggs, a starting time and temperature, when to check, and how to tell it’s done.',
  },
];

export default function App() {
  return (
    <div className="page">
      <header className="site-header">
        <p className="wordmark">
          Small Bake<span className="wordmark-dot" aria-hidden="true">.</span>
        </p>
      </header>
      <main id="main">
        <h1>Small cakes, baked in your air fryer</h1>
        <p className="lede">
          Bring a recipe you love. We’ll scale it to a small tin and give you a starting time and
          temperature you can trust.
        </p>
        <p className="principle">
          Experiment with the <mark>flavours</mark>, not the baking.
        </p>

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
      </main>
    </div>
  );
}
