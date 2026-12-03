import { cn } from '../../lib/utils';

/** The one LycanForge wordmark: same weight, tracking and colour wherever it appears. */
export default function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-display text-xl font-semibold tracking-[-0.04em] text-text-primary', className)}>
      Lycan<span className="font-medium text-text-secondary">Forge</span>
    </span>
  );
}
