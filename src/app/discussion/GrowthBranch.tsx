import { cn } from '@/lib/utils';
import styles from './reading.module.css';

/** Each card grows a pair of leaves. The current tip carries the fruit. */
export function GrowthBranch({ value, total, compact = false }: {
  value: number;
  total: number;
  compact?: boolean;
}) {
  const steps = Array.from({ length: total }, (_, index) => index + 1);
  const stem = 'M0 16' + steps.map(step =>
    step % 2 ? 'c13 -6 29 4 48 0' : 'c13 -3 30 6 48 0'
  ).join('');
  const size = compact ? 15 : 30;

  return (
    <div aria-hidden className={cn('px-3 text-primary', compact ? 'h-4 px-1.5' : 'h-8')}>
      <svg className="ink-edge size-full overflow-visible" fill="currentColor">
        {/* Stretch the stem, but keep each leaf and berry at a fixed aspect ratio. */}
        <svg viewBox={`0 0 ${48 * total} 32`} preserveAspectRatio="none" fill="none" stroke="currentColor">
          <path d={stem} opacity=".28" strokeWidth="1.8" />
          <path
            d={stem} pathLength={total} strokeWidth="3" strokeLinecap="round"
            strokeDasharray={`${total} ${total}`} strokeDashoffset={total - value}
            className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300"
          />
        </svg>
        {steps.map(step => (
          <svg
            key={step}
            x={`${step * 100 / total}%`} y="50%"
            width={size} height={size} viewBox="0 0 32 32" overflow="visible"
          >
            {step === value ? (
              <g className={styles.fruit}>
                <path d="M-4 -5Q-9 -10 -4 -10L-1 -7Q-1 -14 3 -11Q5 -10 2 -6Q9 -10 6 -5L3 -3Z" />
                <path d="M-1 -6C8 -8 10 6 2 8C-7 10 -11 -3 -1 -6Z" />
                <path d="M-4 0Q-5 -3 -1 -4" stroke="var(--background)" strokeLinecap="round" fill="none" opacity=".7" />
              </g>
            ) : (
              <g transform={step % 2 ? undefined : 'scale(1 -1)'} opacity={step < value ? 1 : 0.32}>
                <path d="M-3 0Q-3 -7 9 -10Q9 -1 -3 0Z" />
                {step < value && (
                  <path d="M1 0C-4 -1 -8 3 -13 9Q-3 10 1 0Z" opacity=".72" />
                )}
              </g>
            )}
          </svg>
        ))}
      </svg>
    </div>
  );
}
