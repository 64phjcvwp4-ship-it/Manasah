import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  ElementType,
  ReactNode,
} from 'react';

type StarBorderOwnProps<T extends ElementType> = {
  as?: T;
  className?: string;
  innerClassName?: string;
  children?: ReactNode;
  color?: string;
  speed?: string;
  thickness?: number;
  style?: CSSProperties;
};

export type StarBorderProps<T extends ElementType = 'button'> =
  StarBorderOwnProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof StarBorderOwnProps<T>>;

/**
 * Lightweight, zero-dependency traveling starlight border component inspired by
 * @react-bits/StarBorder-JS-CSS. Pure CSS radial gradients animated strictly on
 * the GPU compositor (transform + opacity) with reduced-motion support.
 */
export function StarBorder<T extends ElementType = 'button'>({
  as,
  className = '',
  innerClassName = '',
  color = 'rgba(255, 255, 255, 0.92)',
  speed = '6s',
  thickness = 1,
  style,
  children,
  ...rest
}: StarBorderProps<T>) {
  const Component = (as || 'button') as ElementType;

  return (
    <Component
      className={`relative inline-block overflow-hidden rounded-full bg-transparent text-left align-middle cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
      style={{
        padding: `${thickness}px`,
        contain: 'paint',
        ...style,
      }}
      {...rest}
    >
      {/* Traveling starlight streak along bottom rim */}
      <span
        aria-hidden="true"
        className="maloxie-star-border-bottom pointer-events-none absolute -bottom-[11px] -right-[250%] z-0 h-[60%] w-[300%] rounded-full opacity-95"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 22%)`,
          animationDuration: speed,
        }}
      />

      {/* Traveling starlight streak along top rim */}
      <span
        aria-hidden="true"
        className="maloxie-star-border-top pointer-events-none absolute -left-[250%] -top-[11px] z-0 h-[60%] w-[300%] rounded-full opacity-95"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 22%)`,
          animationDuration: speed,
        }}
      />

      {/* Crisp inner surface (defaults to obsidian pill, customizable via innerClassName) */}
      <span
        className={`relative z-[1] flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[inherit] border border-white/[0.12] bg-[#0b0b0e] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#141419] ${innerClassName}`}
      >
        {children}
      </span>
    </Component>
  );
}

export default StarBorder;
