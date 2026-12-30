/**
 * Lightweight, zero-dependency, GPU-composited luminous press & chromatic rim
 * aura engine. Uses exact clamped pixel `clip-path: inset(0 round ...)` and
 * inline SVG rounded-rect strokes so pills, circles, and rounded cards render
 * with razor-sharp corner geometry on every browser including iPad/iOS Safari
 * (no `-webkit-mask-composite` or unclipped `mix-blend-mode` square artifacts).
 */

export type AuraTone =
  | 'prismatic'
  | 'violet'
  | 'amber'
  | 'orange'
  | 'cobalt'
  | 'crimson'
  | 'emerald'
  | 'pearl';

interface AuraPalette {
  primary: string;
  secondary: string;
  tertiary: string;
  stops: [string, string, string, string];
  glow: string;
  buttonTint: string;
}

const AURA_PALETTES: Record<AuraTone, AuraPalette> = {
  prismatic: {
    primary: 'rgba(139, 92, 246, 0.42)',
    secondary: 'rgba(56, 189, 248, 0.28)',
    tertiary: 'rgba(244, 182, 108, 0.16)',
    stops: ['#a855f7', '#38bdf8', '#34d399', '#f4b66c'],
    glow: 'rgba(167, 139, 250, 0.26)',
    buttonTint: 'rgba(255, 255, 255, 0.42)',
  },
  pearl: {
    primary: 'rgba(226, 232, 240, 0.34)',
    secondary: 'rgba(196, 181, 253, 0.24)',
    tertiary: 'rgba(125, 211, 252, 0.16)',
    stops: ['#ffffff', '#c4b5fd', '#7dd3fc', '#fde68a'],
    glow: 'rgba(226, 232, 240, 0.22)',
    buttonTint: 'rgba(255, 255, 255, 0.48)',
  },
  violet: {
    primary: 'rgba(139, 92, 246, 0.48)',
    secondary: 'rgba(99, 102, 241, 0.3)',
    tertiary: 'rgba(216, 180, 254, 0.18)',
    stops: ['#8b5cf6', '#c084fc', '#6366f1', '#f472b6'],
    glow: 'rgba(139, 92, 246, 0.3)',
    buttonTint: 'rgba(216, 180, 254, 0.46)',
  },
  amber: {
    primary: 'rgba(217, 138, 74, 0.48)',
    secondary: 'rgba(245, 158, 11, 0.28)',
    tertiary: 'rgba(253, 224, 171, 0.18)',
    stops: ['#d98a4a', '#fbbf24', '#b45309', '#fde68a'],
    glow: 'rgba(217, 138, 74, 0.28)',
    buttonTint: 'rgba(253, 230, 171, 0.46)',
  },
  orange: {
    primary: 'rgba(249, 115, 22, 0.48)',
    secondary: 'rgba(234, 88, 12, 0.3)',
    tertiary: 'rgba(253, 186, 116, 0.18)',
    stops: ['#f97316', '#fbbf24', '#ea580c', '#fdba74'],
    glow: 'rgba(249, 115, 22, 0.3)',
    buttonTint: 'rgba(254, 215, 170, 0.48)',
  },
  cobalt: {
    primary: 'rgba(59, 130, 246, 0.48)',
    secondary: 'rgba(56, 189, 248, 0.3)',
    tertiary: 'rgba(147, 197, 253, 0.18)',
    stops: ['#3b82f6', '#38bdf8', '#6366f1', '#a5f3fc'],
    glow: 'rgba(59, 130, 246, 0.3)',
    buttonTint: 'rgba(191, 219, 254, 0.46)',
  },
  crimson: {
    primary: 'rgba(244, 63, 94, 0.48)',
    secondary: 'rgba(190, 18, 60, 0.3)',
    tertiary: 'rgba(253, 164, 175, 0.18)',
    stops: ['#f43f5e', '#fb923c', '#be123c', '#e879f9'],
    glow: 'rgba(244, 63, 94, 0.28)',
    buttonTint: 'rgba(254, 205, 211, 0.46)',
  },
  emerald: {
    primary: 'rgba(52, 211, 153, 0.48)',
    secondary: 'rgba(16, 185, 129, 0.3)',
    tertiary: 'rgba(167, 243, 208, 0.18)',
    stops: ['#34d399', '#38bdf8', '#10b981', '#a7f3d0'],
    glow: 'rgba(52, 211, 153, 0.28)',
    buttonTint: 'rgba(167, 243, 208, 0.48)',
  },
};

export function productIdToAuraTone(productId?: string): AuraTone {
  switch (productId) {
    case 'habit':
      return 'violet';
    case 'meal':
      return 'amber';
    case 'workout':
      return 'orange';
    case 'body':
      return 'cobalt';
    case 'study':
      return 'crimson';
    case 'forge':
      return 'pearl';
    default:
      return 'prismatic';
  }
}

export function productIdToAccentHex(productId?: string): string {
  switch (productId) {
    case 'habit':
      return '#7c5cff';
    case 'meal':
      return '#d98a4a';
    case 'workout':
      return '#f97316';
    case 'body':
      return '#3b82f6';
    case 'study':
      return '#f43f5e';
    case 'forge':
      return '#e2e8f0';
    default:
      return '#a78bfa';
  }
}

const MAX_ACTIVE_EFFECTS = 12;
const SVG_NS = 'http://www.w3.org/2000/svg';
let overlayRoot: HTMLDivElement | null = null;
let gradientSeq = 0;

const PRESS_SCALE_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(1)' },
  { transform: 'scale(0.972)', offset: 0.28 },
  { transform: 'scale(1.008)', offset: 0.72 },
  { transform: 'scale(1)' },
];

const PRESS_SCALE_TIMING: KeyframeAnimationOptions = {
  duration: 320,
  easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getOverlayRoot(): HTMLDivElement | null {
  if (typeof document === 'undefined') return null;
  if (overlayRoot && overlayRoot.isConnected) return overlayRoot;
  const el = document.createElement('div');
  el.id = 'maloxie-press-aura-layer';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  overlayRoot = el;
  return el;
}

function trimOverlayChildren(root: HTMLDivElement): void {
  while (root.childElementCount >= MAX_ACTIVE_EFFECTS) {
    root.firstElementChild?.remove();
  }
}

function resolveTone(button: Element, surface: Element | null): AuraTone {
  const raw =
    button.getAttribute('data-aura-tone') ??
    surface?.getAttribute('data-aura-tone') ??
    'prismatic';
  return raw in AURA_PALETTES ? (raw as AuraTone) : 'prismatic';
}

function parseSingleRadius(value: string, refDim: number): number {
  const trimmed = value.trim().split(' ')[0] ?? '0';
  const num = Number.parseFloat(trimmed);
  if (!Number.isFinite(num) || num <= 0) return 0;
  if (trimmed.endsWith('%')) {
    return (num / 100) * refDim;
  }
  return num;
}

interface CornerRadii {
  tl: number;
  tr: number;
  br: number;
  bl: number;
  uniform: number;
  isSharp: boolean;
}

/**
 * Computes exact pixel corner radii clamped to the element's half-min-dimension,
 * ensuring stadium pills (`9999px`) and circles map to exact semicircle radii
 * for both CSS `clip-path: inset(0 round ...)` and SVG `<rect rx ry>`.
 */
function measureCornerRadii(el: HTMLElement, rect: DOMRect): CornerRadii {
  const computed = window.getComputedStyle(el);
  const maxR = Math.min(rect.width, rect.height) * 0.5;
  const refDim = Math.min(rect.width, rect.height);

  // Also detect pill classes / soap-bubble buttons whose rounded surface may sit on a child span.
  const className = typeof el.className === 'string' ? el.className : '';
  const isKnownPill =
    className.includes('rounded-full') ||
    className.includes('soap-bubble-button') ||
    el.getAttribute('role') === 'tab';

  let tl = Math.min(maxR, parseSingleRadius(computed.borderTopLeftRadius, refDim));
  let tr = Math.min(maxR, parseSingleRadius(computed.borderTopRightRadius, refDim));
  let br = Math.min(maxR, parseSingleRadius(computed.borderBottomRightRadius, refDim));
  let bl = Math.min(maxR, parseSingleRadius(computed.borderBottomLeftRadius, refDim));

  if (isKnownPill && Math.max(tl, tr, br, bl) < maxR * 0.75) {
    tl = tr = br = bl = maxR;
  } else if (tl === 0 && tr === 0 && br === 0 && bl === 0 && el.firstElementChild instanceof HTMLElement) {
    // Check direct child surface (e.g., StarBorder inner pill) if outer wrapper has no radius.
    const childComputed = window.getComputedStyle(el.firstElementChild);
    const ctl = Math.min(maxR, parseSingleRadius(childComputed.borderTopLeftRadius, refDim));
    if (ctl > 0) {
      tl = ctl;
      tr = Math.min(maxR, parseSingleRadius(childComputed.borderTopRightRadius, refDim));
      br = Math.min(maxR, parseSingleRadius(childComputed.borderBottomRightRadius, refDim));
      bl = Math.min(maxR, parseSingleRadius(childComputed.borderBottomLeftRadius, refDim));
    }
  }

  const uniform = Math.min(maxR, (tl + tr + br + bl) * 0.25);
  return {
    tl,
    tr,
    br,
    bl,
    uniform,
    isSharp: uniform < 2,
  };
}

function applyExactClip(el: HTMLElement, radii: CornerRadii): void {
  const tl = radii.tl.toFixed(1);
  const tr = radii.tr.toFixed(1);
  const br = radii.br.toFixed(1);
  const bl = radii.bl.toFixed(1);
  el.style.borderRadius = `${tl}px ${tr}px ${br}px ${bl}px`;
  const clip = `inset(0px round ${tl}px ${tr}px ${br}px ${bl}px)`;
  el.style.clipPath = clip;
  el.style.setProperty('-webkit-clip-path', clip);
}

/**
 * Builds a razor-sharp SVG rounded-rect luminous rim stroke that matches the
 * exact pill, circle, or card border geometry across all browsers including WebKit.
 */
function createSvgRim(
  width: number,
  height: number,
  radius: number,
  strokeWidth: number,
  stops: [string, string, string, string],
  className: string
): SVGSVGElement {
  gradientSeq = (gradientSeq + 1) % 100000;
  const gradId = `maloxie-rim-grad-${gradientSeq}`;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width.toFixed(2)} ${height.toFixed(2)}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', className);

  const defs = document.createElementNS(SVG_NS, 'defs');
  const grad = document.createElementNS(SVG_NS, 'linearGradient');
  grad.setAttribute('id', gradId);
  grad.setAttribute('x1', '0%');
  grad.setAttribute('y1', '100%');
  grad.setAttribute('x2', '100%');
  grad.setAttribute('y2', '0%');

  const offsets = ['0%', '34%', '68%', '100%'];
  for (let i = 0; i < 4; i++) {
    const stop = document.createElementNS(SVG_NS, 'stop');
    stop.setAttribute('offset', offsets[i]);
    stop.setAttribute('stop-color', stops[i]);
    grad.appendChild(stop);
  }
  defs.appendChild(grad);
  svg.appendChild(defs);

  const inset = strokeWidth * 0.5 + 0.5;
  const rectW = Math.max(0, width - inset * 2);
  const rectH = Math.max(0, height - inset * 2);
  const rx = Math.max(0, Math.min(radius - inset * 0.5, rectW * 0.5, rectH * 0.5));

  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', inset.toFixed(2));
  rect.setAttribute('y', inset.toFixed(2));
  rect.setAttribute('width', rectW.toFixed(2));
  rect.setAttribute('height', rectH.toFixed(2));
  rect.setAttribute('rx', rx.toFixed(2));
  rect.setAttribute('ry', rx.toFixed(2));
  rect.setAttribute('fill', 'none');
  rect.setAttribute('stroke', `url(#${gradId})`);
  rect.setAttribute('stroke-width', String(strokeWidth));

  svg.appendChild(rect);
  return svg;
}

/**
 * Triggers the origin-aware button specular bloom, sheen sweep, and exact SVG
 * rounded rim flash synchronized with the button's tactile press scale.
 */
function spawnButtonBurst(
  button: HTMLElement,
  rect: DOMRect,
  clientX: number,
  clientY: number,
  palette: AuraPalette
): void {
  const root = getOverlayRoot();
  if (!root) return;
  if (rect.width < 12 || rect.height < 12) return;
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;

  const radii = measureCornerRadii(button, rect);
  // Skip plain unboxed rectangular text links so we never draw a square box over typography.
  if (radii.isSharp) return;

  trimOverlayChildren(root);

  const host = document.createElement('div');
  host.className = 'maloxie-aura-btn';
  host.style.left = `${rect.left}px`;
  host.style.top = `${rect.top}px`;
  host.style.width = `${rect.width}px`;
  host.style.height = `${rect.height}px`;
  applyExactClip(host, radii);

  // Sync the overlay's press scale directly with the button so edges stay locked together.
  host.animate(PRESS_SCALE_KEYFRAMES, PRESS_SCALE_TIMING);

  const localX = clientX > 0 ? clientX - rect.left : rect.width * 0.5;
  const localY = clientY > 0 ? clientY - rect.top : rect.height * 0.5;
  const maxDist = Math.hypot(
    Math.max(localX, rect.width - localX),
    Math.max(localY, rect.height - localY)
  );
  const bloomSize = Math.max(76, maxDist * 1.9);

  host.style.setProperty('--aura-x', `${localX.toFixed(1)}px`);
  host.style.setProperty('--aura-y', `${localY.toFixed(1)}px`);
  host.style.setProperty('--aura-bloom', `${bloomSize.toFixed(1)}px`);
  host.style.setProperty('--aura-tint', palette.buttonTint);
  host.style.setProperty('--aura-primary', palette.primary);

  const bloom = document.createElement('span');
  bloom.className = 'maloxie-aura-btn-bloom';

  const sheen = document.createElement('span');
  sheen.className = 'maloxie-aura-btn-sheen';

  const rim = createSvgRim(
    rect.width,
    rect.height,
    radii.uniform,
    1.75,
    palette.stops,
    'maloxie-aura-svg-rim maloxie-aura-btn-rim'
  );

  host.append(bloom, sheen, rim);
  root.appendChild(host);

  const cleanup = () => {
    host.remove();
  };
  bloom.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 900);
}

/**
 * Triggers the signature chromatic rim flare + rising frosted light wave over a card/surface.
 */
export function triggerSurfaceAura(
  surface: HTMLElement,
  options?: { clientX?: number; clientY?: number; tone?: AuraTone }
): void {
  if (prefersReducedMotion()) return;
  const root = getOverlayRoot();
  if (!root) return;

  const rect = surface.getBoundingClientRect();
  if (rect.width < 60 || rect.height < 40) return;
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;

  const radii = measureCornerRadii(surface, rect);
  if (radii.isSharp) return;

  trimOverlayChildren(root);

  const tone =
    options?.tone && options.tone in AURA_PALETTES
      ? options.tone
      : resolveTone(surface, surface);
  const palette = AURA_PALETTES[tone];

  const cx = options?.clientX ?? rect.left + rect.width * 0.5;
  const cy = options?.clientY ?? rect.top + rect.height * 0.85;
  const originX = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
  const originY = Math.max(0, Math.min(100, ((cy - rect.top) / rect.height) * 100));

  const host = document.createElement('div');
  host.className = 'maloxie-aura-surface';
  host.style.left = `${rect.left}px`;
  host.style.top = `${rect.top}px`;
  host.style.width = `${rect.width}px`;
  host.style.height = `${rect.height}px`;
  applyExactClip(host, radii);

  host.style.setProperty('--aura-ox', `${originX.toFixed(1)}%`);
  host.style.setProperty('--aura-oy', `${originY.toFixed(1)}%`);
  host.style.setProperty('--aura-primary', palette.primary);
  host.style.setProperty('--aura-secondary', palette.secondary);
  host.style.setProperty('--aura-tertiary', palette.tertiary);
  host.style.setProperty('--aura-glow', palette.glow);

  // Soft chromatic inner wash rising from the pressed button
  const wash = document.createElement('span');
  wash.className = 'maloxie-aura-surface-wash';

  // Crisp rising frosted light-wave sweeping across the card face
  const wave = document.createElement('span');
  wave.className = 'maloxie-aura-surface-wave';

  // Exact SVG rounded-rect luminous rim hugging the card perimeter cleanly on all browsers
  const rim = createSvgRim(
    rect.width,
    rect.height,
    radii.uniform,
    2.25,
    palette.stops,
    'maloxie-aura-svg-rim maloxie-aura-surface-border'
  );

  host.append(wash, wave, rim);
  root.appendChild(host);

  const cleanup = () => {
    host.remove();
  };
  rim.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 1250);
}

/**
 * Installs a subtle, global press-aura listener for buttons and interactive tabs.
 * Returns a cleanup callback.
 */
export function installLuminousPress(): () => void {
  if (typeof document === 'undefined') return () => {};

  const handlePointerDown = (event: PointerEvent) => {
    if (prefersReducedMotion()) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const target = event.target as Element | null;
    if (!target) return;

    const button = target.closest(
      'button:not(:disabled), [role="tab"]:not([aria-disabled="true"]), a[data-aura-button="true"]'
    ) as HTMLElement | null;
    if (!button) return;
    if (button.hasAttribute('data-aura-off')) return;

    // Measure the unscaled rect BEFORE starting the button press scale animation.
    const rect = button.getBoundingClientRect();

    button.animate(PRESS_SCALE_KEYFRAMES, PRESS_SCALE_TIMING);

    const surface = button.closest(
      '[data-aura-surface], article, form, [role="dialog"] > div.relative, aside'
    ) as HTMLElement | null;

    const tone = resolveTone(button, surface);
    const palette = AURA_PALETTES[tone];

    spawnButtonBurst(button, rect, event.clientX, event.clientY, palette);

    // Fire the signature luminous card-rim & rising wave when pressing inside a surface card
    if (surface && surface !== button && !surface.hasAttribute('data-aura-off')) {
      const sRect = surface.getBoundingClientRect();
      const isCardSized =
        sRect.width <= Math.min(window.innerWidth * 0.96, 1280) &&
        sRect.height <= Math.max(window.innerHeight * 1.15, 920);
      if (isCardSized) {
        triggerSurfaceAura(surface, {
          clientX: event.clientX,
          clientY: event.clientY,
          tone,
        });
      }
    }
  };

  document.addEventListener('pointerdown', handlePointerDown, { passive: true });
  return () => {
    document.removeEventListener('pointerdown', handlePointerDown);
    if (overlayRoot) {
      overlayRoot.remove();
      overlayRoot = null;
    }
  };
}
