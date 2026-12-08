export default function HowItWorksSection({ steps = [] }) {
  return (
    <section className="landing-section" aria-labelledby="landing-how-title">
      <div className="landing-section__head">
        <h2 id="landing-how-title">How it works</h2>
      </div>

      <ol className="landing-steps-grid">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="landing-step premium-card-block">
            <span className="landing-step__number" aria-hidden="true">{index + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
