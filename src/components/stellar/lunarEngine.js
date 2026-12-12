import { drawFourPointStar } from './stellarPrimitives';

// ─── Responsive Colossal Full Frostmoon Metrics (Low Lunar Orbit Scale) ──────
export function getHeroMoonMetrics(w, h) {
  const isMobile = w < 768;
  const isTablet = w >= 768 && w < 1024;

  let radius;
  let targetX;
  let targetY;

  if (isMobile) {
    radius = Math.max(155, Math.min(210, w * 0.44));
    targetX = w * 0.70;
    targetY = Math.max(140, Math.min(230, h * 0.25));
  } else if (isTablet) {
    radius = Math.max(250, Math.min(340, Math.min(w * 0.33, h * 0.38)));
    targetX = w * 0.70;
    targetY = Math.max(200, Math.min(330, h * 0.34));
  } else {
    radius = Math.max(380, Math.min(490, Math.min(w * 0.30, h * 0.48)));
    targetX = w * 0.745;
    targetY = Math.max(250, Math.min(410, h * 0.39));
  }

  return { radius, targetX, targetY };
}

// ─── Lightweight 3D Rotating Lunar Albedo Engine ──────────────────────────────
const TEX_W = 2048;
const IS_COMPACT_VIEWPORT = typeof window !== 'undefined' && window.innerWidth < 768;
const SPH_R = IS_COMPACT_VIEWPORT ? 220 : 280;
const SPH_SIZE = SPH_R * 2;
const TEX_H = SPH_SIZE;
const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

let lunarEngineCache = null;

function loadLunarTexture(url, targetR, targetG, targetB, onLoaded) {
  if (typeof window === 'undefined') return;
  const img = new Image();
  img.src = url;
  img.onload = () => {
    try {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = TEX_W;
      offCanvas.height = TEX_H;
      const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
      offCtx.drawImage(img, 0, 0, TEX_W, TEX_H);
      const data = offCtx.getImageData(0, 0, TEX_W, TEX_H).data;
      const len = TEX_W * TEX_H;
      for (let i = 0, j = 0; i < len; i++, j += 4) {
        targetR[i] = data[j];
        targetG[i] = data[j + 1];
        targetB[i] = data[j + 2];
      }
      if (onLoaded) onLoaded();
    } catch (_) {}
  };
}

function getLunarEngine() {
  if (typeof document === 'undefined') return null;
  if (lunarEngineCache) return lunarEngineCache;

  const totalPixels = TEX_W * TEX_H;
  const texDarkR = new Uint8Array(totalPixels);
  const texDarkG = new Uint8Array(totalPixels);
  const texDarkB = new Uint8Array(totalPixels);
  const texLightR = new Uint8Array(totalPixels);
  const texLightG = new Uint8Array(totalPixels);
  const texLightB = new Uint8Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    texDarkR[i] = 18;
    texDarkG[i] = 34;
    texDarkB[i] = 62;
    texLightR[i] = 195;
    texLightG[i] = 220;
    texLightB[i] = 242;
  }

  const axialTilt = -0.18;
  const cosTilt = Math.cos(axialTilt);
  const sinTilt = Math.sin(axialTilt);
  const MAX = SPH_SIZE * SPH_SIZE;
  const lutPixIdx = new Uint32Array(MAX);
  const lutRowOff = new Uint32Array(MAX);
  const lutUFixed = new Uint32Array(MAX);
  const lutShade = new Uint16Array(MAX);
  const lutFresnel = new Uint8Array(MAX);
  const lutAlpha = new Uint8Array(MAX);

  let count = 0;
  for (let py = 0; py < SPH_SIZE; py++) {
    const nyLocal = (py + 0.5 - SPH_R) / SPH_R;
    const rowOff = py * TEX_W;

    for (let px = 0; px < SPH_SIZE; px++) {
      const nxLocal = (px + 0.5 - SPH_R) / SPH_R;
      const rSq = nxLocal * nxLocal + nyLocal * nyLocal;
      if (rSq > 1.0) continue;

      const rDist = Math.sqrt(rSq);
      const nzLocal = Math.sqrt(Math.max(0, 1.0 - rSq));
      const lon = Math.atan2(nxLocal, nzLocal);
      const uFloat = (((lon / (Math.PI * 2)) + 0.5) * TEX_W + TEX_W) % TEX_W;

      const nxScreen = nxLocal * cosTilt - nyLocal * sinTilt;
      const nyScreen = nxLocal * sinTilt + nyLocal * cosTilt;
      const sunDot = nxScreen * 0.46 - nyScreen * 0.22 + nzLocal * 0.86;
      const leftTwilight = Math.max(0.36, Math.min(1.0, (nxScreen + 1.05) / 1.15));
      const shade = Math.max(0.30, Math.min(1.12, (0.38 + Math.max(0, sunDot) * 0.72) * leftTwilight));
      const fresnel = Math.pow(rDist, 3.6) * (0.26 + 0.34 * leftTwilight);
      const edgeAA = rDist > 0.992 ? Math.max(0, (1.0 - rDist) / 0.008) : 1.0;

      lutPixIdx[count] = py * SPH_SIZE + px;
      lutRowOff[count] = rowOff;
      lutUFixed[count] = (uFloat * 256) | 0;
      lutShade[count] = (shade * 256) | 0;
      lutFresnel[count] = (fresnel * 255) | 0;
      lutAlpha[count] = (edgeAA * 255) | 0;
      count++;
    }
  }

  const sphereCanvas = document.createElement('canvas');
  sphereCanvas.width = SPH_SIZE;
  sphereCanvas.height = SPH_SIZE;
  const sphereCtx = sphereCanvas.getContext('2d');
  const imgData = sphereCtx.createImageData(SPH_SIZE, SPH_SIZE);
  const out32 = new Uint32Array(imgData.data.buffer);

  lunarEngineCache = {
    count,
    axialTilt,
    lutPixIdx,
    lutRowOff,
    lutUFixed,
    lutShade,
    lutFresnel,
    lutAlpha,
    texDarkR,
    texDarkG,
    texDarkB,
    texLightR,
    texLightG,
    texLightB,
    sphereCanvas,
    sphereCtx,
    imgData,
    out32,
    lastUShiftTexel: -1,
    lastThemeDark: null,
  };

  const resetCache = () => {
    if (lunarEngineCache) {
      lunarEngineCache.lastUShiftTexel = -1;
      lunarEngineCache.lastThemeDark = null;
    }
  };

  loadLunarTexture('/assets/lunar/lunar_dark.webp', texDarkR, texDarkG, texDarkB, resetCache);
  loadLunarTexture('/assets/lunar/lunar_light.webp', texLightR, texLightG, texLightB, resetCache);

  return lunarEngineCache;
}

// ─── Colossal 3D-Rotating Genshin Impact Full Frostmoon ─────────────────────
export function drawFrostmoon(
  ctx,
  x,
  y,
  radius,
  palette,
  frame,
  isDark,
  rotation = 0,
  opacity = 1
) {
  if (radius <= 2) return;
  const engine = getLunarEngine();
  if (!engine) return;

  ctx.save();
  const buoyY = PREFERS_REDUCED_MOTION ? y : y + Math.sin(frame * 0.012) * 2.5;
  const R = radius;
  const scale = R / 400;

  ctx.translate(x, buoyY);
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));

  ctx.fillStyle = isDark ? '#040917' : '#E2E8F0';
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.996, 0, Math.PI * 2);
  ctx.fill();

  const rotLon = rotation;
  const darkFacing = Math.max(0, -Math.cos(rotLon));

  const coronaR = R * 1.52;
  const coronaGrad = ctx.createRadialGradient(0, 0, R * 0.94, 0, 0, coronaR);
  if (isDark) {
    coronaGrad.addColorStop(0, 'rgba(186, 230, 253, 0.36)');
    coronaGrad.addColorStop(0.15, 'rgba(125, 211, 252, 0.20)');
    coronaGrad.addColorStop(0.42, 'rgba(56, 189, 248, 0.08)');
    coronaGrad.addColorStop(0.75, 'rgba(14, 116, 144, 0.025)');
    coronaGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  } else {
    coronaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    coronaGrad.addColorStop(0.25, 'rgba(2, 132, 199, 0.10)');
    coronaGrad.addColorStop(1, 'rgba(241, 245, 249, 0)');
  }
  ctx.fillStyle = coronaGrad;
  ctx.beginPath();
  ctx.arc(0, 0, coronaR, 0, Math.PI * 2);
  ctx.fill();

  if (darkFacing > 0.08) {
    const eclipseGrad = ctx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 1.68);
    eclipseGrad.addColorStop(0, `rgba(0, 240, 255, ${(0.42 * darkFacing).toFixed(3)})`);
    eclipseGrad.addColorStop(0.18, `rgba(56, 189, 248, ${(0.22 * darkFacing).toFixed(3)})`);
    eclipseGrad.addColorStop(0.48, `rgba(14, 116, 144, ${(0.07 * darkFacing).toFixed(3)})`);
    eclipseGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = eclipseGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.68, 0, Math.PI * 2);
    ctx.fill();
  }

  const uShiftTexel = ((Math.round((rotLon / (Math.PI * 2)) * TEX_W) % TEX_W) + TEX_W) % TEX_W;
  const uShiftFixed = uShiftTexel << 8;
  const isInitialOrThemeSwitch =
    engine.lastUShiftTexel === -1 || isDark !== engine.lastThemeDark;
  const shouldUpdateTexture =
    isInitialOrThemeSwitch ||
    (frame % 3 === 0 && uShiftTexel !== engine.lastUShiftTexel);

  if (shouldUpdateTexture) {
    engine.lastUShiftTexel = uShiftTexel;
    engine.lastThemeDark = isDark;

    const { count, lutPixIdx, lutRowOff, lutUFixed, lutShade, lutFresnel, lutAlpha, out32 } = engine;
    const tR = isDark ? engine.texDarkR : engine.texLightR;
    const tG = isDark ? engine.texDarkG : engine.texLightG;
    const tB = isDark ? engine.texDarkB : engine.texLightB;
    const mask = TEX_W - 1;

    for (let i = 0; i < count; i++) {
      const uPos = lutUFixed[i] + uShiftFixed;
      const u0 = (uPos >> 8) & mask;
      const u1 = (u0 + 1) & mask;
      const frac = uPos & 255;
      const invFrac = 256 - frac;

      const row = lutRowOff[i];
      const idx0 = row + u0;
      const idx1 = row + u1;

      const tr = (tR[idx0] * invFrac + tR[idx1] * frac) >> 8;
      const tg = (tG[idx0] * invFrac + tG[idx1] * frac) >> 8;
      const tb = (tB[idx0] * invFrac + tB[idx1] * frac) >> 8;

      const sh = lutShade[i];
      const fr = lutFresnel[i];

      let r = ((tr * sh) >> 8) + ((fr * 225) >> 8);
      let g = ((tg * sh) >> 8) + ((fr * 244) >> 8);
      let b = ((tb * sh) >> 8) + fr;

      if (r > 255) r = 255;
      if (g > 255) g = 255;
      if (b > 255) b = 255;

      out32[lutPixIdx[i]] = (lutAlpha[i] << 24) | (b << 16) | (g << 8) | r;
    }

    engine.sphereCtx.putImageData(engine.imgData, 0, 0);
  }

  ctx.save();
  ctx.rotate(engine.axialTilt);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(engine.sphereCanvas, -R, -R, R * 2, R * 2);
  ctx.restore();

  if (darkFacing > 0.12) {
    const radarAngle = frame * 0.022;
    const radarR = R * 1.05;
    ctx.save();
    ctx.rotate(radarAngle);
    const sweepGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radarR);
    sweepGrad.addColorStop(0, `rgba(0, 240, 255, ${(0.32 * darkFacing).toFixed(3)})`);
    sweepGrad.addColorStop(0.65, `rgba(56, 189, 248, ${(0.14 * darkFacing).toFixed(3)})`);
    sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = sweepGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radarR, -0.42, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.82 * darkFacing).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radarR, 0);
    ctx.stroke();
    ctx.restore();

    const pulseProgress = (frame % 150) / 150;
    const pulseR = R * pulseProgress * 1.12;
    const pulseAlpha = Math.sin(pulseProgress * Math.PI) * 0.45 * darkFacing;
    ctx.save();
    ctx.strokeStyle = isDark
      ? `rgba(56, 189, 248, ${pulseAlpha.toFixed(3)})`
      : `rgba(2, 132, 199, ${pulseAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1, 1.8 * scale);
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(125, 211, 252, 0.28)' : 'rgba(2, 132, 199, 0.18)';
  ctx.lineWidth = Math.max(2.5, 4.5 * scale);
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isDark ? 'rgba(224, 242, 254, 0.86)' : 'rgba(2, 132, 199, 0.55)';
  ctx.lineWidth = Math.max(1.1, 1.6 * scale);
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const wheelRot = -frame * 0.00045 + rotation * 0.32;
  ctx.save();
  ctx.rotate(wheelRot);

  const ring1R = R * 1.10;
  ctx.strokeStyle = isDark ? 'rgba(125, 211, 252, 0.16)' : 'rgba(2, 132, 199, 0.12)';
  ctx.lineWidth = Math.max(0.6, 0.95 * scale);
  ctx.beginPath();
  ctx.arc(0, 0, ring1R, 0, Math.PI * 2);
  ctx.stroke();

  const ring2R = R * 1.21;
  ctx.strokeStyle = isDark ? 'rgba(186, 230, 253, 0.25)' : 'rgba(2, 132, 199, 0.16)';
  ctx.lineWidth = Math.max(0.75, 1.15 * scale);
  ctx.beginPath();
  ctx.arc(0, 0, ring2R, 0, Math.PI * 2);
  ctx.stroke();

  for (let k = 0; k < 48; k++) {
    const ang = (k * Math.PI) / 24;
    const isCardinal = k % 12 === 0;
    const isMajor = k % 4 === 0;
    const tickLen = (isCardinal ? 13 : isMajor ? 7.5 : 3.8) * scale;
    const rIn = ring2R - tickLen * 0.5;
    const rOut = ring2R + tickLen * 0.5;

    ctx.strokeStyle = isDark
      ? isCardinal
        ? 'rgba(255, 255, 255, 0.50)'
        : isMajor
          ? 'rgba(186, 230, 253, 0.30)'
          : 'rgba(125, 211, 252, 0.15)'
      : isCardinal
        ? 'rgba(2, 132, 199, 0.38)'
        : 'rgba(2, 132, 199, 0.16)';
    ctx.lineWidth = Math.max(0.5, (isCardinal ? 1.2 : isMajor ? 0.85 : 0.55) * scale);
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
    ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
    ctx.stroke();
  }

  const ring3R = R * 1.32;
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.11)' : 'rgba(2, 132, 199, 0.08)';
  ctx.lineWidth = Math.max(0.6, 0.85 * scale);
  ctx.setLineDash([Math.max(3, 6 * scale), Math.max(5, 10 * scale)]);
  ctx.beginPath();
  ctx.arc(0, 0, ring3R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  for (let si = 0; si < 8; si++) {
    const ang = (si * Math.PI) / 4;
    const targetRing = si % 2 === 0 ? ring2R : ring1R;
    const sx = Math.cos(ang) * targetRing;
    const sy = Math.sin(ang) * targetRing;
    const sparkPulse = 0.45 + 0.35 * Math.sin(frame * 0.032 + si * 0.9);
    const starSize = Math.max(1.6, (si % 2 === 0 ? 4.0 : 2.6) * scale);

    ctx.save();
    ctx.fillStyle = isDark ? '#FFFFFF' : '#0284C7';
    ctx.globalAlpha = Math.max(0, Math.min(1, opacity * sparkPulse));
    drawFourPointStar(ctx, sx, sy, starSize, frame * 0.02 + si * (Math.PI / 8));
    ctx.restore();
  }

  const HEX_DIALS = ['0x00', '0x15', '0x2A', '0x3F', '0x54', '0x69', '0x7E', '0x93', '0xA8', '0xBD', '0xD2', '0xE7'];
  if (darkFacing > 0.22) {
    ctx.save();
    ctx.font = `bold ${Math.max(7, Math.round(8.5 * scale))}px "JetBrains Mono", monospace`;
    ctx.fillStyle = isDark
      ? `rgba(56, 189, 248, ${(0.78 * darkFacing).toFixed(3)})`
      : `rgba(2, 132, 199, ${(0.78 * darkFacing).toFixed(3)})`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let hx = 0; hx < 12; hx++) {
      const hxAng = (hx * Math.PI) / 6;
      const hxR = ring2R + 13 * scale;
      ctx.save();
      ctx.translate(Math.cos(hxAng) * hxR, Math.sin(hxAng) * hxR);
      ctx.rotate(hxAng + Math.PI / 2);
      ctx.fillText(HEX_DIALS[hx], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}
