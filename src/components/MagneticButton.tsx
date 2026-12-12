import React, { useRef, type ReactNode, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  href?: string;
  as?: 'button' | 'a';
  type?: 'button' | 'submit' | 'reset';
  target?: string;
  rel?: string;
  title?: string;
  disabled?: boolean;
  strength?: number;
  'aria-label'?: string;
}

const SPRING_CONFIG = { stiffness: 260, damping: 20, mass: 0.2 };

export default function MagneticButton({
  children,
  className = '',
  onClick,
  href,
  as = 'button',
  type = 'button',
  target,
  rel,
  title,
  disabled = false,
  strength = 0.22,
  'aria-label': ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, SPRING_CONFIG);
  const springY = useSpring(rawY, SPRING_CONFIG);

  const handleMouse = (e: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    if (typeof window !== 'undefined' && window.matchMedia) {
      if (
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
    }

    if (!ref.current) return;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    rawX.set((e.clientX - (left + width / 2)) * strength);
    rawY.set((e.clientY - (top + height / 2)) * strength);
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (as === 'a') {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        className={className}
        onClick={onClick}
        href={href}
        target={target}
        rel={rel}
        title={title}
        aria-label={ariaLabel}
        onMouseMove={handleMouse}
        onMouseLeave={reset}
        whileTap={{ scale: 0.97 }}
        style={{ x: springX, y: springY }}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      className={className}
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      style={{ x: springX, y: springY }}
    >
      {children}
    </motion.button>
  );
}
