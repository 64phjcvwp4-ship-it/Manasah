import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

export type AnimatedContentEase =
  | 'power2.out'
  | 'power3.out'
  | 'power4.out'
  | 'expo.out'
  | 'back.out'
  | (string & {});

const EASE_MAP: Record<string, string> = {
  'power2.out': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  'power3.out': 'cubic-bezier(0.22, 1, 0.36, 1)',
  'power4.out': 'cubic-bezier(0.16, 1, 0.3, 1)',
  'expo.out': 'cubic-bezier(0.19, 1, 0.22, 1)',
  'back.out': 'cubic-bezier(0.34, 1.36, 0.64, 1)',
};

export interface AnimatedContentProps {
  children: ReactNode;
  /** Slide distance in pixels before settling at rest. */
  distance?: number;
  /** Axis of travel into the final position. */
  direction?: 'vertical' | 'horizontal';
  /** Invert the incoming direction (top/left instead of bottom/right). */
  reverse?: boolean;
  /** Transition duration in seconds. */
  duration?: number;
  /** GSAP-style ease preset or raw CSS timing function. */
  ease?: AnimatedContentEase;
  /** Starting opacity when animateOpacity is enabled. */
  initialOpacity?: number;
  /** Whether to fade opacity alongside the transform. */
  animateOpacity?: boolean;
  /** Initial scale before settling to 1. */
  scale?: number;
  /** IntersectionObserver visibility threshold (0 to 1). */
  threshold?: number;
  /** Delay before starting the reveal, in seconds. */
  delay?: number;
  /** Only animate the first time it enters the viewport. */
  once?: boolean;
  /** Optional seconds after reveal before fading back out (0 disables). */
  disappearAfter?: number;
  /** Exit transition duration in seconds when disappearAfter > 0. */
  disappearDuration?: number;
  /** Optional subtle exit ease when disappearAfter > 0. */
  disappearEase?: AnimatedContentEase;
  /** Callback fired once the entrance transition finishes. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
  /** Optional luminous press aura surface tone for frosted card containers. */
  auraTone?: string;
}

/**
 * Lightweight, zero-dependency scroll reveal component inspired by
 * @react-bits/AnimatedContent-JS-CSS. Uses native IntersectionObserver and
 * GPU-composited transform/opacity transitions for smooth mobile performance.
 */
export function AnimatedContent({
  children,
  distance = 40,
  direction = 'vertical',
  reverse = false,
  duration = 0.75,
  ease = 'power3.out',
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.12,
  delay = 0,
  once = true,
  disappearAfter = 0,
  disappearDuration = 0.5,
  disappearEase = 'power2.out',
  onComplete,
  className = '',
  style,
  auraTone,
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [phase, setPhase] = useState<'hidden' | 'visible' | 'exited'>(
    prefersReducedMotion ? 'visible' : 'hidden'
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setPhase('visible');
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setPhase('visible');
      return;
    }

    let disappearTimer: number | null = null;
    let completeTimer: number | null = null;
    let revealed = false;

    const triggerReveal = () => {
      if (revealed && once) return;
      revealed = true;
      setPhase('visible');

      const totalMs = Math.max(0, (delay + duration) * 1000);
      if (onCompleteRef.current && !completedRef.current) {
        completeTimer = window.setTimeout(() => {
          completedRef.current = true;
          onCompleteRef.current?.();
        }, totalMs);
      }

      if (disappearAfter > 0) {
        disappearTimer = window.setTimeout(() => {
          setPhase('exited');
        }, totalMs + disappearAfter * 1000);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          triggerReveal();
          if (once) observer.disconnect();
        } else if (!once && revealed) {
          if (disappearTimer) window.clearTimeout(disappearTimer);
          setPhase('hidden');
          revealed = false;
        }
      },
      {
        threshold: Math.min(1, Math.max(0, threshold)),
        rootMargin: '0px 0px -24px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (disappearTimer) window.clearTimeout(disappearTimer);
      if (completeTimer) window.clearTimeout(completeTimer);
    };
  }, [delay, disappearAfter, duration, once, prefersReducedMotion, threshold]);

  const sign = reverse ? -1 : 1;
  const offsetPx = distance * sign;
  const hiddenTransform =
    direction === 'horizontal'
      ? `translate3d(${offsetPx}px, 0, 0) scale(${scale})`
      : `translate3d(0, ${offsetPx}px, 0) scale(${scale})`;

  const isVisible = phase === 'visible';
  const isExiting = phase === 'exited';

  const resolvedEase = EASE_MAP[ease] ?? ease;
  const resolvedExitEase = EASE_MAP[disappearEase] ?? disappearEase;

  const animatedStyle: CSSProperties = prefersReducedMotion
    ? { ...style }
    : {
        opacity: isVisible ? 1 : animateOpacity ? initialOpacity : 1,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transitionProperty: animateOpacity ? 'transform, opacity' : 'transform',
        transitionDuration: isExiting ? `${disappearDuration}s` : `${duration}s`,
        transitionTimingFunction: isExiting ? resolvedExitEase : resolvedEase,
        transitionDelay: isVisible ? `${delay}s` : '0s',
        willChange: isVisible ? 'auto' : 'transform, opacity',
        ...style,
      };

  return (
    <div
      ref={ref}
      className={className}
      style={animatedStyle}
      {...(auraTone ? { 'data-aura-surface': '', 'data-aura-tone': auraTone } : {})}
    >
      {children}
    </div>
  );
}

export default AnimatedContent;
