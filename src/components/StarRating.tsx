import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  interactive?: boolean;
  onChange?: (val: number) => void;
}

export function StarRating({
  value,
  size = 'sm',
  showValue = false,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const iconClass =
    size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-1" role={interactive ? 'radiogroup' : undefined} aria-label={`Rating ${value.toFixed(1)} out of 5`}>
      <div className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(value);
          if (interactive && onChange) {
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={star === value}
                aria-label={`${star} star${star > 1 ? 's' : ''}`}
                onClick={() => onChange(star)}
                className="p-0.5 text-[#92400E] hover:scale-110 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] rounded-sm"
              >
                <Star
                  className={iconClass}
                  fill={filled ? '#92400E' : 'none'}
                  strokeWidth={1.75}
                />
              </button>
            );
          }
          return (
            <Star
              key={star}
              className={`${iconClass} ${filled ? 'text-[#92400E]' : 'text-[#D6CEBE]'}`}
              fill={filled ? '#92400E' : 'none'}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          );
        })}
      </div>
      {showValue && (
        <span className="font-mono text-xs font-medium text-[#1A1918] tabular-nums ml-1">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
