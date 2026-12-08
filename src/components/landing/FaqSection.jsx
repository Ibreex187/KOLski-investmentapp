export default function FaqSection({ faqItems = [] }) {
  return (
    <section className="landing-section" aria-labelledby="landing-faq-title">
      <div className="landing-section__head">
        <h2 id="landing-faq-title">Questions</h2>
      </div>

      <div className="faq-list">
        {faqItems.map(({ question, answer }) => (
          <details key={question} className="faq-item premium-card-block">
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
