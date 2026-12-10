import React, { useEffect, useRef } from 'react';
import { spawnRealConstellation } from '../utils/constellations';
import {
  PALETTES,
  GLOW_INTERVAL_MIN,
  GLOW_INTERVAL_MAX,
  MAX_SIMULTANEOUS_GLOWS,
  rand,
  pick,
  createStaticParticle,
} from './stellar/stellarPrimitives';
import { getHeroMoonMetrics, drawFrostmoon } from './stellar/lunarEngine';
import {
  renderParticles,
  renderMeteors,
  renderConstellations,
  renderAstrolabeResonance,
} from './stellar/stellarCanvasRenderer';
import { computeMoonFrameState } from './stellar/moonFrameState';

export { getHeroMoonMetrics, drawFrostmoon };

/**
 * StellarBackground — Stellar-Glimmer & Nod-Krai Celestial Sky Engine
 * Orchestrates parallax starfield particles, constellations, meteors,
 * the Frostmoon albedo sphere, and interactive astrolabe resonance.
 */
export default function StellarBackground({
  loadProgress = 0,
  isWarping = false,
  loaderExited = true,
  activeSection = 0,
  isAdminRoute = false,
  isAccessingMainframe = false,
  mainframeProgress = 0,
  isReturning = false,
  returnProgress = 0,
}) {
  const canvasRef = useRef(null);
  const loadProgressRef = useRef(loadProgress);
  const isWarpingRef = useRef(isWarping);
  const loaderExitedRef = useRef(loaderExited);
  const activeSectionRef = useRef(activeSection);
  const isAdminRouteRef = useRef(isAdminRoute);
  const isAccessingMainframeRef = useRef(isAccessingMainframe);
  const mainframeProgressRef = useRef(mainframeProgress);
  const isReturningRef = useRef(isReturning);
  const returnProgressRef = useRef(returnProgress);
  const warpStartTimeRef = useRef(0);

  const meteorMilestone40Ref = useRef(false);
  const meteorMilestone65Ref = useRef(false);
  const meteorMilestone90Ref = useRef(false);

  useEffect(() => {
    loadProgressRef.current = loadProgress;
  }, [loadProgress]);

  useEffect(() => {
    isAdminRouteRef.current = isAdminRoute;
  }, [isAdminRoute]);

  useEffect(() => {
    isAccessingMainframeRef.current = isAccessingMainframe;
  }, [isAccessingMainframe]);

  useEffect(() => {
    mainframeProgressRef.current = mainframeProgress;
  }, [mainframeProgress]);

  useEffect(() => {
    isReturningRef.current = isReturning;
  }, [isReturning]);

  useEffect(() => {
    returnProgressRef.current = returnProgress;
  }, [returnProgress]);

  useEffect(() => {
    if (isWarping && !isWarpingRef.current) {
      warpStartTimeRef.current = performance.now();
    }
    isWarpingRef.current = isWarping;
  }, [isWarping]);

  useEffect(() => {
    loaderExitedRef.current = loaderExited;
  }, [loaderExited]);

  useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = window.innerWidth;
    let h = window.innerHeight;
    let particles = [];
    let constellations = [];
    let meteors = [];
    let raf;
    let frame = 0;
    let currentParallaxX = 0;
    let prevParallaxX = 0;
    let wasWarping = false;
    let nextGlowFrame = 25;
    let nextConstellationFrame = 20;
    let nextMeteorFrame = 80;
    let mouseX = -1000;
    let mouseY = -1000;
    let activeMoonInfo = null;

    const prefersReducedMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

    const getTheme = () => document.documentElement.getAttribute('data-theme') || 'dark';

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isSmall = w < 768;
      const palette = PALETTES[getTheme()] || PALETTES.dark;
      const density = isSmall ? 28000 : 14000;
      const minCount = isSmall ? 36 : 75;
      const count = Math.max(minCount, Math.floor((w * h) / density));
      particles = Array.from({ length: count }, () => createStaticParticle(w, h, palette));
      constellations = [];
      meteors = [];
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    const triggerRandomGlow = () => {
      const eligible = particles.filter((p) => p.isStar && p.glowPhase === 'idle');
      if (eligible.length === 0) return;

      const maxGlows = w < 768 ? 2 : MAX_SIMULTANEOUS_GLOWS;
      const currentGlowing = particles.filter((p) => p.glowPhase !== 'idle').length;
      if (currentGlowing >= maxGlows) return;

      const target = eligible[Math.floor(Math.random() * eligible.length)];
      target.glowPhase = 'rising';
      target.glowProgress = 0;
    };

    const spawnConstellation = () => {
      const maxConstellations = w < 768 ? 1 : 2;
      if (isWarpingRef.current || constellations.length >= maxConstellations) return;
      const getStarColor = () => pick(PALETTES[getTheme()]?.star || PALETTES.dark.star);
      const c = spawnRealConstellation(w, h, rand, getStarColor, constellations, activeMoonInfo);
      if (c) constellations.push(c);
    };

    const spawnMeteor = () => {
      if (isWarpingRef.current || meteors.length >= 2) return;
      const angle = rand(0.50, 0.72);
      const speed = rand(15, 23);
      meteors.push({
        x: rand(w * 0.05, w * 0.72),
        y: rand(h * 0.04, h * 0.22),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: rand(90, 160),
        life: 0,
        maxLife: rand(35, 52),
        size: rand(1.6, 2.6),
      });
    };

    const animate = () => {
      raf = requestAnimationFrame(animate);
      frame++;
      ctx.clearRect(0, 0, w, h);

      const theme = getTheme();
      const palette = PALETTES[theme] || PALETTES.dark;
      const isDark = theme === 'dark';

      const targetParallaxX = prefersReducedMotion ? 0 : -activeSectionRef.current * (w * 0.85);
      currentParallaxX += (targetParallaxX - currentParallaxX) * 0.085;
      const velocity = currentParallaxX - prevParallaxX;
      prevParallaxX = currentParallaxX;
      const isMovingFast = !prefersReducedMotion && Math.abs(velocity) > 0.6;
      const stretchFactor = !prefersReducedMotion ? 1 + Math.min(Math.abs(velocity) * 0.038, 2.2) : 1;

      const currentLoadProg =
        typeof window !== 'undefined' && window.__stellarLoadProgress !== undefined
          ? window.__stellarLoadProgress
          : (loadProgressRef.current || 0);

      const onAdmin =
        isAdminRouteRef.current ||
        (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin'));
      const isAccessing = isAccessingMainframeRef.current;
      const accessProgress = mainframeProgressRef.current || 0;

      activeMoonInfo = computeMoonFrameState({
        w,
        h,
        currentParallaxX,
        prefersReducedMotion,
        onAdmin,
        isAccessing,
        accessProgress,
        isRet: isReturningRef.current,
        retProg: returnProgressRef.current || 0,
        loaderExited: loaderExitedRef.current,
        isWarping: isWarpingRef.current,
        warpStartTime: warpStartTimeRef.current,
        loadProgress: currentLoadProg,
        activeSection: activeSectionRef.current,
      });

      if (wasWarping && !isWarpingRef.current) {
        nextConstellationFrame = frame + 15;
        nextMeteorFrame = frame + 45;
      }
      wasWarping = Boolean(isWarpingRef.current);

      if (frame >= nextGlowFrame) {
        triggerRandomGlow();
        nextGlowFrame = frame + rand(GLOW_INTERVAL_MIN, GLOW_INTERVAL_MAX);
      }

      if (frame >= nextConstellationFrame && !isWarpingRef.current) {
        spawnConstellation();
        nextConstellationFrame = frame + (w < 768 ? rand(300, 600) : rand(200, 450));
      }

      if (frame >= nextMeteorFrame && !isWarpingRef.current) {
        spawnMeteor();
        nextMeteorFrame = frame + rand(350, 750);
      }

      if (!loaderExitedRef.current && !isWarpingRef.current) {
        const prog = Math.max(0.05, Math.min(1.0, currentLoadProg));
        if (prog >= 0.40 && !meteorMilestone40Ref.current) {
          meteorMilestone40Ref.current = true;
          spawnMeteor();
        }
        if (prog >= 0.65 && !meteorMilestone65Ref.current) {
          meteorMilestone65Ref.current = true;
          spawnMeteor();
        }
        if (prog >= 0.90 && !meteorMilestone90Ref.current) {
          meteorMilestone90Ref.current = true;
          spawnMeteor();
        }
        if (prog >= 0.35 && constellations.length === 0) spawnConstellation();
        if (prog >= 0.70 && constellations.length < 2) spawnConstellation();
      }

      renderParticles({
        ctx,
        w,
        frame,
        particles,
        palette,
        currentParallaxX,
        activeMoonInfo,
        prefersReducedMotion,
        isWarping: isWarpingRef.current,
        loaderExited: loaderExitedRef.current,
        loadProgress: currentLoadProg,
        isAccessing,
        accessProgress,
        isMovingFast,
        stretchFactor,
      });

      renderMeteors({ ctx, meteors, palette });

      if (isWarpingRef.current) {
        if (constellations.length > 0) constellations = [];
      } else {
        renderConstellations({ ctx, w, frame, constellations, currentParallaxX, mouseX, mouseY, palette });
      }

      if (activeMoonInfo) {
        ctx.globalAlpha = 1;
        drawFrostmoon(
          ctx,
          activeMoonInfo.x,
          activeMoonInfo.y,
          activeMoonInfo.radius,
          palette,
          frame,
          isDark,
          activeMoonInfo.orbitLongitude,
          activeMoonInfo.sectionDimming
        );
      }

      if (!prefersReducedMotion && mouseX >= 0 && mouseY >= 0 && mouseY < h * 0.72) {
        renderAstrolabeResonance({
          ctx,
          w,
          frame,
          particles,
          constellations,
          activeMoonInfo,
          currentParallaxX,
          mouseX,
          mouseY,
          palette,
          isDark,
        });
      }

      ctx.globalAlpha = 1;
    };

    window.addEventListener('resize', resize);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
