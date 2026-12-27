import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { Star } from 'lucide-react';

export interface PeekRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  max?: number;
  labels?: string[];
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  readOnly?: boolean;
  label?: string;
  showCaption?: boolean;
  className?: string;
}

const DEFAULT_LABELS = ['Rough', 'Fair', 'Good', 'Great', 'Love it'];

const SIZE_MAP = {
  sm: { icon: 'h-4 w-4', button: 'h-7 w-7', gap: 'gap-0.5', text: 'text-[11px]' },
  md: { icon: 'h-5 w-5', button: 'h-9 w-9', gap: 'gap-1', text: 'text-xs' },
  lg: { icon: 'h-6 w-6', button: 'h-10 w-10', gap: 'gap-1.5', text: 'text-xs' },
} as const;

/**
 * Zero-dependency interactive star rating component inspired by
 * @react-bits/PeekRating-JS-CSS. Features a smooth spring wave peek on hover
 * or touch scrub, a floating rating peek label, and full keyboard support.
 */
export function PeekRating({
  value,
  onChange,
  max = 5,
  labels = DEFAULT_LABELS,
  color = '#f59e0b',
  size = 'md',
  tone = 'dark',
  readOnly = false,
  label = 'Rate this app',
  showCaption = true,
  className = '',
}: PeekRatingProps) {
  const groupId = useId();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef(false);

  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const [poppedIndex, setPoppedIndex] = useState<number | null>(null);

  const dims = SIZE_MAP[size];
  const isDark = tone === 'dark';
  const displayValue = hoverValue ?? value;
  const activeLabel =
    displayValue > 0
      ? labels[Math.min(labels.length - 1, Math.max(0, displayValue - 1))] ?? `${displayValue}/${max}`
      : '';

  const commitRating = (next: number) => {
    if (readOnly || !onChange) return;
    const clamped = Math.min(max, Math.max(1, next));
    setPoppedIndex(clamped);
    onChange(clamped);
    window.setTimeout(() => {
      setPoppedIndex((prev) => (prev === clamped ? null : prev));
    }, 340);
  };

  const ratingFromClientX = (clientX: number): number | null => {
    const track = trackRef.current;
    if (!track) return null;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const ratio = (clientX - rect.left) / rect.width;
    const idx = Math.ceil(ratio * max);
    return Math.min(max, Math.max(1, idx));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (readOnly) return;
    if (event.pointerType === 'touch') {
      scrubbingRef.current = true;
      const next = ratingFromClientX(event.clientX);
      if (next !== null) setHoverValue(next);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (readOnly) return;
    if (event.pointerType === 'touch' && !scrubbingRef.current) return;
    const next = ratingFromClientX(event.clientX);
    if (next !== null && next !== hoverValue) {
      setHoverValue(next);
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (readOnly || !scrubbingRef.current) return;
    scrubbingRef.current = false;
    const next = ratingFromClientX(event.clientX);
    setHoverValue(null);
    if (next !== null) commitRating(next);
  };

  const handlePointerLeave = () => {
    scrubbingRef.current = false;
    setHoverValue(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly || !onChange) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commitRating(value < max ? value + 1 : max);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitRating(value > 1 ? value - 1 : 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      commitRating(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitRating(max);
    }
  };

  const emptyColor = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(20,25,22,0.18)';
  const captionClass = isDark ? 'text-white/60' : 'text-muted';
  const savedCaptionClass = isDark ? 'text-white/85' : 'text-forest';

  return (
    <div
      className={`inline-flex flex-col items-start gap-1.5 select-none ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative flex items-center gap-2.5">
        <div
          ref={trackRef}
          role="radiogroup"
          aria-label={label}
          tabIndex={readOnly ? -1 : 0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerLeave}
          onPointerLeave={handlePointerLeave}
          className={`relative inline-flex items-center ${dims.gap} touch-none outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-full ${
            isDark
              ? 'focus-visible:ring-white/40 focus-visible:ring-offset-[#0b0b0e]'
              : 'focus-visible:ring-forest/40 focus-visible:ring-offset-surface'
          }`}
        >
          {Array.from({ length: max }, (_, idx) => {
            const starNum = idx + 1;
            const isFilled = starNum <= displayValue;
            const isPeekTarget = hoverValue === starNum;
            const isNeighbor =
              hoverValue !== null && Math.abs(hoverValue - starNum) === 1;
            const isPopped = poppedIndex === starNum;

            // Smooth spring wave lift & tilt matching PeekRating feel
            let transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
            if (isPopped) {
              transform = 'translate3d(0, -4px, 0) scale(1.28) rotate(-8deg)';
            } else if (isPeekTarget) {
              transform = 'translate3d(0, -4px, 0) scale(1.22) rotate(-6deg)';
            } else if (isNeighbor) {
              const tilt = hoverValue! > starNum ? -4 : 4;
              transform = `translate3d(0, -2px, 0) scale(1.08) rotate(${tilt}deg)`;
            } else if (hoverValue !== null && starNum < hoverValue) {
              transform = 'translate3d(0, -1px, 0) scale(1.04) rotate(0deg)';
            }

            return (
              <button
                key={`${groupId}-${starNum}`}
                type="button"
                role="radio"
                aria-checked={value === starNum}
                aria-label={`${starNum} out of ${max} stars${labels[idx] ? `, ${labels[idx]}` : ''}`}
                tabIndex={-1}
                disabled={readOnly}
                onClick={(e) => {
                  e.stopPropagation();
                  commitRating(starNum);
                }}
                onMouseEnter={() => {
                  if (!readOnly) setHoverValue(starNum);
                }}
                className={`relative inline-flex ${dims.button} items-center justify-center rounded-full bg-transparent p-0 transition-transform duration-200 motion-reduce:transition-none ${
                  readOnly ? 'cursor-default' : 'cursor-pointer'
                }`}
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                  transform,
                }}
              >
                {/* Floating peek label pill above the hovered star */}
                {!readOnly && isPeekTarget && labels[idx] && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium shadow-md ${
                      isDark
                        ? 'bg-white text-[#08080a]'
                        : 'bg-forest text-surface'
                    }`}
                  >
                    {labels[idx]}
                  </span>
                )}

                <Star
                  className={`${dims.icon} transition-colors duration-150 motion-reduce:transition-none`}
                  style={{
                    color: isFilled ? color : emptyColor,
                    fill: isFilled ? color : 'transparent',
                    filter: isFilled && isPeekTarget ? `drop-shadow(0 0 8px ${color}88)` : undefined,
                  }}
                />
              </button>
            );
          })}
        </div>

        {showCaption && (
          <span
            className={`${dims.text} font-medium whitespace-nowrap tabular-nums transition-colors ${
              value > 0 && hoverValue === null ? savedCaptionClass : captionClass
            }`}
          >
            {hoverValue !== null
              ? `${hoverValue}/${max}`
              : value > 0
                ? `${value}/${max} · ${activeLabel}`
                : 'Tap to rate'}
          </span>
        )}
      </div>
    </div>
  );
}

export default PeekRating;
