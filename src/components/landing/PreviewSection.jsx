import { useState } from 'react';

export default function PreviewSection({ screens = [], size }) {
  const [activeKey, setActiveKey] = useState(screens[0]?.key);

  if (!screens.length) return null;

  const active = screens.find((screen) => screen.key === activeKey) || screens[0];

  return (
    <div className="landing-hero__panel">
      <div className="landing-preview premium-card-block">
        <h2 id="landing-preview-title">A look inside the demo</h2>

        <div className="landing-preview__tabs" role="tablist" aria-labelledby="landing-preview-title">
          {screens.map((screen) => {
            const selected = screen.key === active.key;
            return (
              <button
                key={screen.key}
                id={`landing-preview-tab-${screen.key}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="landing-preview-panel"
                className={`landing-preview__tab${selected ? ' is-active' : ''}`}
                onClick={() => setActiveKey(screen.key)}
              >
                {screen.label}
              </button>
            );
          })}
        </div>

        <figure
          id="landing-preview-panel"
          role="tabpanel"
          aria-labelledby={`landing-preview-tab-${active.key}`}
          className="landing-preview__figure"
        >
          <div className="landing-preview__frame">
            {/* The first screen is visible on load, so it loads eagerly; the others are lazy. */}
            {screens.map((screen, index) => (
              <img
                key={screen.key}
                src={screen.src}
                alt={screen.key === active.key ? screen.alt : ''}
                aria-hidden={screen.key === active.key ? undefined : true}
                width={size?.width}
                height={size?.height}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                decoding="async"
                className={`landing-preview__image${screen.key === active.key ? ' is-active' : ''}`}
              />
            ))}
          </div>
          <figcaption>These screens come from the demo account you can open with one click.</figcaption>
        </figure>
      </div>
    </div>
  );
}
