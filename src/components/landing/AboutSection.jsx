import { ExternalLink } from 'lucide-react';

export default function AboutSection({ links = [] }) {
  return (
    <section className="landing-section" aria-labelledby="landing-about-title">
      <div className="landing-about premium-card-block">
        <h2 id="landing-about-title">About this project</h2>
        <p>
          KOLski is a full-stack portfolio project by Yusuf Ibrahim Kolade. The front end uses
          React and Redux; the back end uses Node.js, Express and MongoDB, with more than 300
          automated tests. Both are deployed on Vercel.
        </p>
        <ul className="landing-about__links">
          {links.map(({ label, href }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <span>{label}</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
