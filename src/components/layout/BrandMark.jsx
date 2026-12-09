import { TrendingUp } from 'lucide-react';

export default function BrandMark({ size = 32 }) {
  return (
    <span className="shell-brand-mark" style={{ width: size, height: size }} aria-hidden="true">
      <TrendingUp size={Math.round(size * 0.56)} strokeWidth={2.4} />
    </span>
  );
}
