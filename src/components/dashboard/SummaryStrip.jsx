import { Link } from 'react-router-dom';

export default function SummaryStrip({ items = [], variant = 'default' }) {
  const stripClassName = variant === 'trade' ? 'trade-overview-strip' : 'funding-summary-grid';
  const cardBaseClassName = variant === 'trade' ? 'trade-overview-card' : 'funding-summary-card';

  return (
    <div className={stripClassName}>
      {items.map((item) => {
        const toneClassName = variant === 'trade' && item.tone
          ? ` ${cardBaseClassName}--${item.tone}`
          : '';
        const content = (
          <>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <small>{item.note}</small>
          </>
        );

        if (item.to) {
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`${cardBaseClassName}${toneClassName} summary-card-link`}
            >
              {content}
            </Link>
          );
        }

        return (
          <article key={item.label} className={`${cardBaseClassName}${toneClassName}`}>
            {content}
          </article>
        );
      })}
    </div>
  );
}
