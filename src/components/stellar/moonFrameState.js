import { easeInOutQuad, easeInOutCubic } from './stellarPrimitives';
import { getHeroMoonMetrics } from './lunarEngine';

export function computeMoonFrameState({
  w,
  h,
  scrollProgress = 0,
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
}) {
  const { radius: targetRadius, targetX, targetY } = getHeroMoonMetrics(w, h);
  const distantRadius = Math.max(26, Math.min(38, w * 0.025));
  const distantX = w * 0.58;
  const distantY = h * 0.16;

  let moonX, moonY, moonRadius, moonOrbitLongitude, moonSectionDimming;

  // Vertical scroll orbital descent choreography:
  // Hero (0.0) -> calm vertical glide/recede & dim behind Projects (0.5) -> peaceful lower-horizon rest at Contact (1.0)
  const t = prefersReducedMotion ? 0 : Math.max(0, Math.min(1, scrollProgress));
  const midBell = Math.sin(t * Math.PI);
  const endEase = easeInOutQuad(t);

  const moonDrawX = prefersReducedMotion
    ? targetX
    : targetX + w * 0.06 * midBell - w * 0.10 * endEase;
  const moonDrawY = prefersReducedMotion
    ? targetY
    : targetY + h * 0.24 * midBell + h * 0.22 * endEase;
  const orbitLongitude = prefersReducedMotion ? 0 : t * 0.45;
  const orbitScale = prefersReducedMotion
    ? 1
    : Math.max(0.72, 1 - 0.26 * midBell - 0.18 * endEase);
  const finalRadius = targetRadius * orbitScale;
  const scrollDimming = prefersReducedMotion
    ? 1.0
    : Math.max(0.54, 1.0 - 0.45 * midBell - 0.32 * endEase);

  const isMobile = w < 768;
  const adminRadius = isMobile
    ? Math.max(54, Math.min(70, w * 0.15))
    : Math.max(80, Math.min(130, Math.min(w * 0.09, h * 0.15)));
  const adminX = isMobile ? w - adminRadius - 18 : Math.max(w * 0.86, w - adminRadius - 32);
  const adminY = isMobile ? adminRadius + 18 : Math.max(adminRadius + 24, h * 0.18);

  if (isAccessing) {
    const u = easeInOutCubic(Math.max(0, Math.min(1, accessProgress)));
    const arcBell = Math.sin(u * Math.PI);
    moonX = moonDrawX + (adminX - moonDrawX) * u + (w * 0.5 - (moonDrawX + adminX) * 0.5) * 0.45 * arcBell;
    moonY = moonDrawY + (adminY - moonDrawY) * u - h * 0.04 * arcBell;
    moonRadius = finalRadius + (adminRadius - finalRadius) * u + Math.min(w, h) * 0.045 * arcBell;
    moonOrbitLongitude = orbitLongitude + u * Math.PI;
    moonSectionDimming = 0.88 + 0.12 * arcBell;
  } else if (isRet) {
    const u = easeInOutCubic(Math.max(0, Math.min(1, retProg)));
    const arcBell = Math.sin(u * Math.PI);
    moonX = adminX + (targetX - adminX) * u + (w * 0.5 - (adminX + targetX) * 0.5) * 0.45 * arcBell;
    moonY = adminY + (targetY - adminY) * u - h * 0.04 * arcBell;
    moonRadius = adminRadius + (targetRadius - adminRadius) * u + Math.min(w, h) * 0.045 * arcBell;
    moonOrbitLongitude = Math.PI * (1 - u);
    moonSectionDimming = 0.88 + 0.12 * u;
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
    moonSectionDimming = scrollDimming;
  }

  return {
    x: moonX,
    y: moonY,
    radius: moonRadius,
    orbitLongitude: moonOrbitLongitude,
    sectionDimming: moonSectionDimming,
  };
}
