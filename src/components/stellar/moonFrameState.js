import { easeInOutQuad, easeInOutCubic } from './stellarPrimitives';
import { getHeroMoonMetrics } from './lunarEngine';

export function computeMoonFrameState({
  w,
  h,
  currentParallaxX,
  prefersReducedMotion,
  onAdmin,
  isAccessing,
  accessProgress,
  isRet,
  retProg,
  loaderExited,
  isWarping,
  warpStartTime,
  loadProgress,
  activeSection,
}) {
  const { radius: targetRadius, targetX, targetY } = getHeroMoonMetrics(w, h);
  const distantRadius = Math.max(26, Math.min(38, w * 0.025));
  const distantX = w * 0.58;
  const distantY = h * 0.16;

  let moonX, moonY, moonRadius, moonOrbitLongitude, moonSectionDimming;

  const totalSpan = Math.max(w, w * 3.4);
  const orbitFactor = prefersReducedMotion ? 0 : currentParallaxX / totalSpan;
  const contactShiftT = prefersReducedMotion
    ? 0
    : Math.max(0, Math.min(1, (-currentParallaxX / (w * 0.85) - 2.8) / 1.2));
  const contactExtraShiftX = -w * 0.62 * contactShiftT;

  const moonDrawX = prefersReducedMotion ? targetX : targetX + currentParallaxX * 0.095 + contactExtraShiftX;
  const arcElevation = prefersReducedMotion ? 0 : Math.sin(Math.abs(orbitFactor) * Math.PI) * 38;
  const moonDrawY = targetY - arcElevation;
  const orbitLongitude = prefersReducedMotion ? 0 : orbitFactor * 0.35;
  const orbitScale = prefersReducedMotion ? 1 : 1 + Math.sin(Math.abs(orbitFactor) * Math.PI) * 0.06;
  const finalRadius = targetRadius * orbitScale;

  const isMobile = w < 768;
  const adminRadius = isMobile
    ? Math.max(54, Math.min(70, w * 0.15))
    : Math.max(80, Math.min(130, Math.min(w * 0.09, h * 0.15)));
  const adminX = isMobile ? w - adminRadius - 18 : Math.max(w * 0.86, w - adminRadius - 32);
  const adminY = isMobile ? adminRadius + 18 : Math.max(adminRadius + 24, h * 0.18);

  const flyCenterX = w * 0.50;
  const flyCenterY = Math.max(160, Math.min(h * 0.44, h - 220));
  const flyRadius = Math.max(finalRadius * 1.30, Math.min(w * 0.40, h * 0.44));

  if (isAccessing) {
    if (accessProgress <= 0.62) {
      const u1 = easeInOutCubic(accessProgress / 0.62);
      moonX = moonDrawX + (flyCenterX - moonDrawX) * u1;
      moonY = moonDrawY + (flyCenterY - moonDrawY) * u1;
      moonRadius = finalRadius + (flyRadius - finalRadius) * u1;
      moonOrbitLongitude = orbitLongitude + u1 * Math.PI;
      moonSectionDimming = 1.0;
    } else if (accessProgress <= 0.80) {
      moonX = flyCenterX;
      moonY = flyCenterY;
      moonRadius = flyRadius;
      moonOrbitLongitude = orbitLongitude + Math.PI;
      moonSectionDimming = 1.0;
    } else {
      const u3 = easeInOutQuad((accessProgress - 0.80) / 0.20);
      moonX = flyCenterX + (adminX - flyCenterX) * u3;
      moonY = flyCenterY + (adminY - flyCenterY) * u3;
      moonRadius = flyRadius + (adminRadius - flyRadius) * u3;
      moonOrbitLongitude = orbitLongitude + Math.PI;
      moonSectionDimming = 1.0 - u3 * 0.12;
    }
  } else if (isRet) {
    if (retProg <= 0.42) {
      const u1 = easeInOutQuad(retProg / 0.42);
      moonX = adminX + (flyCenterX - adminX) * u1;
      moonY = adminY + (flyCenterY - adminY) * u1;
      moonRadius = adminRadius + (flyRadius - adminRadius) * u1;
      moonOrbitLongitude = Math.PI;
      moonSectionDimming = 0.88 + u1 * 0.12;
    } else {
      const u2 = easeInOutCubic((retProg - 0.42) / 0.58);
      moonX = flyCenterX + (targetX - flyCenterX) * u2;
      moonY = flyCenterY + (targetY - flyCenterY) * u2;
      moonRadius = flyRadius + (targetRadius - flyRadius) * u2;
      moonOrbitLongitude = Math.PI - u2 * Math.PI;
      moonSectionDimming = 1.0;
    }
  } else if (onAdmin) {
    moonX = adminX;
    moonY = adminY;
    moonRadius = adminRadius;
    moonOrbitLongitude = Math.PI;
    moonSectionDimming = 0.88;
  } else if (!loaderExited && !isWarping) {
    const prog = Math.max(0.05, Math.min(1.0, loadProgress));
    moonX = distantX;
    moonY = distantY;
    moonRadius = distantRadius * (0.65 + 0.35 * prog);
    moonOrbitLongitude = 0;
    moonSectionDimming = 0.28 + 0.72 * prog;
  } else if (isWarping) {
    const WARP_DURATION_MS = 1520;
    const elapsed = warpStartTime > 0 ? performance.now() - warpStartTime : 0;
    const approachT = easeInOutQuad(Math.min(1, Math.max(0, elapsed / WARP_DURATION_MS)));
    moonX = distantX + (targetX - distantX) * approachT;
    moonY = distantY + (targetY - distantY) * approachT;
    moonRadius = distantRadius + (targetRadius - distantRadius) * approachT;
    moonOrbitLongitude = 0;
    moonSectionDimming = 1.0;
  } else {
    moonX = moonDrawX;
    moonY = moonDrawY;
    moonRadius = finalRadius;
    moonOrbitLongitude = orbitLongitude;
    moonSectionDimming = activeSection >= 4 ? 0.78 : activeSection >= 2 ? 0.92 : 1.0;
  }

  return {
    x: moonX,
    y: moonY,
    radius: moonRadius,
    orbitLongitude: moonOrbitLongitude,
    sectionDimming: moonSectionDimming,
  };
}
