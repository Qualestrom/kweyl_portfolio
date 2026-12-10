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

export function MainframeProvider({ children }: { children: ReactNode }) {
  const [isAccessingMainframe, setIsAccessingMainframe] = useState(false);
  const [mainframeProgress, setMainframeProgress] = useState(0);
  const [isReturning, setIsReturning] = useState(false);
  const [returnProgress, setReturnProgress] = useState(0);

  const animFrameRef = useRef<number | null>(null);
  const navigate = useNavigate();

  // Trigger: Public Portfolio -> Admin (Moon flies to center, rotates to Dark Side Logic Core, then docks to Admin)
  const triggerMainframeAccess = useCallback(() => {
    if (isAccessingMainframe || isReturning) return;
    setIsAccessingMainframe(true);
    setMainframeProgress(0);

    const DURATION = 2300; // ms: cinematic orbital flight directly in front of Dark Side
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / DURATION));
      setMainframeProgress(progress);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        // Complete transition: navigate to /admin
        navigate('/admin');
        setTimeout(() => {
          setIsAccessingMainframe(false);
          setMainframeProgress(0);
        }, 250);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  }, [isAccessingMainframe, isReturning, navigate]);

  // Trigger: Admin -> Public Portfolio (Moon rotates back to Light Side and returns to Hero)
  const triggerReturnToPortfolio = useCallback(() => {
    if (isAccessingMainframe || isReturning) return;
    setIsReturning(true);
    setReturnProgress(0);

    const DURATION = 1600; // ms: reverse orbital departure back to Light Side
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / DURATION));
      setReturnProgress(progress);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        // Complete return: navigate to /
        navigate('/');
        setTimeout(() => {
          setIsReturning(false);
          setReturnProgress(0);
        }, 200);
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
