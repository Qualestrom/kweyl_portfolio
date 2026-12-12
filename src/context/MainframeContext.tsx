import React, { createContext, useContext, useState, useRef, useCallback, useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export interface MainframeContextValue {
  isAccessingMainframe: boolean;
  mainframeProgress: number;
  isReturning: boolean;
  returnProgress: number;
  triggerMainframeAccess: () => void;
  triggerReturnToPortfolio: () => void;
}

declare global {
  interface Window {
    __triggerMainframeAccess?: () => void;
    __triggerReturnToPortfolio?: () => void;
  }
}

const MainframeContext = createContext<MainframeContextValue>({
  isAccessingMainframe: false,
  mainframeProgress: 0,
  isReturning: false,
  returnProgress: 0,
  triggerMainframeAccess: () => {},
  triggerReturnToPortfolio: () => {},
});

export const useMainframe = (): MainframeContextValue => useContext(MainframeContext);

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function MainframeProvider({ children }: { children: ReactNode }) {
  const [isAccessingMainframe, setIsAccessingMainframe] = useState(false);
  const [mainframeProgress, setMainframeProgress] = useState(0);
  const [isReturning, setIsReturning] = useState(false);
  const [returnProgress, setReturnProgress] = useState(0);

  const animFrameRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  // Trigger: Public Portfolio -> Admin (Smooth orbital arc & 180° eclipse rotation)
  const triggerMainframeAccess = useCallback(() => {
    if (isAccessingMainframe || isReturning) return;
    setIsAccessingMainframe(true);
    setMainframeProgress(0);

    const DURATION = prefersReducedMotion() ? 220 : 1350;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / DURATION));
      setMainframeProgress(progress);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        animFrameRef.current = null;
        navigate('/admin');
        finishTimerRef.current = window.setTimeout(() => {
          finishTimerRef.current = null;
          setIsAccessingMainframe(false);
          setMainframeProgress(0);
        }, 240);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  }, [isAccessingMainframe, isReturning, navigate]);

  // Trigger: Admin -> Public Portfolio (Moon rotates back to Light Side and returns to Hero)
  const triggerReturnToPortfolio = useCallback(() => {
    if (isAccessingMainframe || isReturning) return;
    setIsReturning(true);
    setReturnProgress(0);

    const DURATION = prefersReducedMotion() ? 200 : 950;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / DURATION));
      setReturnProgress(progress);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        animFrameRef.current = null;
        navigate('/');
        finishTimerRef.current = window.setTimeout(() => {
          finishTimerRef.current = null;
          setIsReturning(false);
          setReturnProgress(0);
        }, 220);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  }, [isAccessingMainframe, isReturning, navigate]);

  // Expose global test hooks if window exists
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__triggerMainframeAccess = triggerMainframeAccess;
      window.__triggerReturnToPortfolio = triggerReturnToPortfolio;
    }
  }, [triggerMainframeAccess, triggerReturnToPortfolio]);

  return (
    <MainframeContext.Provider
      value={{
        isAccessingMainframe,
        mainframeProgress,
        isReturning,
        returnProgress,
        triggerMainframeAccess,
        triggerReturnToPortfolio,
      }}
    >
      {children}
    </MainframeContext.Provider>
  );
}

export default MainframeContext;
