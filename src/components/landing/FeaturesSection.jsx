export default function FeaturesSection({ featureCards = [] }) {
  return (
    <section className="landing-section" aria-labelledby="landing-features-title">
      <div className="landing-section__head">
        <h2 id="landing-features-title">What you can do</h2>
      </div>

      <div className="landing-grid">
        {featureCards.map(({ title, description, icon: Icon }) => (
          <article key={title} className="landing-card premium-card-block">
            <span className="landing-card__icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
