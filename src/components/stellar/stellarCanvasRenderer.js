import {
  drawFourPointStar,
  drawIcePrism,
  easeInOutQuad,
  GLOW_RISE_SPEED,
  GLOW_FALL_SPEED,
} from './stellarPrimitives';

export function renderParticles({
  ctx,
  w,
  frame,
  particles,
  palette,
  currentParallaxX,
  activeMoonInfo,
  prefersReducedMotion,
  isWarping,
  loaderExited,
  loadProgress,
  isAccessing,
  accessProgress,
  isMovingFast,
  stretchFactor,
}) {
  const wrapSpan = w + 240;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const depth = p.depth || (p.isStar ? 0.85 : 0.35);
    const drawX = (((p.x + currentParallaxX * depth + 120) % wrapSpan) + wrapSpan) % wrapSpan - 120;
    const drawY = p.y;

    if (
      activeMoonInfo &&
      Math.hypot(drawX - activeMoonInfo.x, drawY - activeMoonInfo.y) < activeMoonInfo.radius * 1.02
    ) {
      continue;
    }

    if (!prefersReducedMotion) {
      p.rotation += p.rotationSpeed;
    }

    const breath = prefersReducedMotion
      ? 0
      : p.breathDepth * Math.sin(p.breathSpeed * frame + p.breathPhase);
    let opacity = p.baseOpacity + breath;

    if (p.glowPhase === 'rising') {
      p.glowProgress += GLOW_RISE_SPEED;
      if (p.glowProgress >= 1) {
        p.glowProgress = 1;
        p.glowPhase = 'falling';
      }
    } else if (p.glowPhase === 'falling') {
      p.glowProgress -= GLOW_FALL_SPEED;
      if (p.glowProgress <= 0) {
        p.glowProgress = 0;
        p.glowPhase = 'idle';
      }
    }

    const glowEased = easeInOutQuad(p.glowProgress);
    const isGlowing = p.glowPhase !== 'idle' && p.glowProgress > 0.01;

    if (isGlowing) {
      ctx.globalAlpha = 1;
      const bloomSize = p.size * (3.5 + glowEased * 8);
      const outerGrad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, bloomSize);
      outerGrad.addColorStop(0, `rgba(255, 255, 255, ${(glowEased * 0.55).toFixed(3)})`);
      outerGrad.addColorStop(0.25, `rgba(${palette.glowRgb}, ${(glowEased * 0.32).toFixed(3)})`);
      outerGrad.addColorStop(0.6, `rgba(${palette.glowRgb}, ${(glowEased * 0.08).toFixed(3)})`);
      outerGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(drawX, drawY, bloomSize, 0, Math.PI * 2);
      ctx.fill();
      opacity = Math.min(1, opacity + glowEased * 0.75);
    }

    const warpDim = isWarping ? 0.35 : 1.0;
    let loaderDim = 1.0;

    if (!loaderExited && !isWarping) {
      const prog = Math.max(0.05, Math.min(1.0, loadProgress));
      const activateThreshold = p.tier === 0 ? 0.05 : p.tier === 1 ? 0.18 : 0.45;
      if (prog < activateThreshold) continue;
      loaderDim = 0.22 + 0.78 * Math.min(1, (prog - activateThreshold) / 0.20);
    }

    ctx.globalAlpha = Math.max(0.02, Math.min(1, opacity * warpDim * loaderDim));
    const accessWarp = isAccessing && accessProgress < 0.65
      ? 1.0 + Math.sin((accessProgress / 0.65) * Math.PI) * 2.2
      : 1;
    const particleStretch = (p.tier === 2 && isMovingFast ? stretchFactor : 1) * accessWarp;

    if (p.isStar) {
      ctx.fillStyle = isGlowing ? palette.glowCore : p.color;
      drawFourPointStar(
        ctx,
        drawX,
        drawY,
        p.size * (isGlowing ? 1 + glowEased * 0.45 : 1),
        p.rotation,
        particleStretch
      );
    } else if (p.isPrism) {
      drawIcePrism(ctx, drawX, drawY, p.size, p.rotation, palette, particleStretch);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.tier === 2 && isMovingFast) {
        ctx.ellipse(drawX, drawY, p.size * particleStretch, p.size / Math.sqrt(particleStretch), 0, 0, Math.PI * 2);
      } else {
        ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function renderMeteors({ ctx, meteors, palette }) {
  for (let mi = meteors.length - 1; mi >= 0; mi--) {
    const m = meteors[mi];
    m.x += m.vx;
    m.y += m.vy;
    m.life++;
    const progress = m.life / m.maxLife;
    if (progress >= 1) {
      meteors.splice(mi, 1);
      continue;
    }

    const alpha = Math.sin(progress * Math.PI);
    const speedMag = Math.hypot(m.vx, m.vy) || 1;
    const tailX = m.x - (m.vx / speedMag) * m.length;
    const tailY = m.y - (m.vy / speedMag) * m.length;

    ctx.save();
    ctx.shadowColor = `rgba(${palette.glowRgb}, 0.8)`;
    ctx.shadowBlur = 6;
    const meteorGrad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
    meteorGrad.addColorStop(0, `rgba(${palette.glowRgb}, 0)`);
    meteorGrad.addColorStop(0.65, `rgba(${palette.glowRgb}, ${(alpha * 0.75).toFixed(3)})`);
    meteorGrad.addColorStop(1, palette.glowCore);

    ctx.strokeStyle = meteorGrad;
    ctx.lineWidth = m.size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(m.x, m.y);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.size * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderConstellations({ ctx, w, frame, constellations, currentParallaxX, mouseX, mouseY, palette }) {
  const midShift = currentParallaxX * 0.45;

  for (let ci = constellations.length - 1; ci >= 0; ci--) {
    const c = constellations[ci];

    c.isNearMouse =
      mouseX >= 0 &&
      mouseY >= 0 &&
      c.nodes.some((n) => {
        const nx = (((n.x + midShift) % w) + w) % w;
        return Math.hypot(nx - mouseX, n.y - mouseY) < 140;
      });

    if (c.phase === 'drawing') {
      const currentEdge = c.edges[c.activeEdgeIdx];
      if (currentEdge) {
        currentEdge.drawn += c.drawSpeed;
        if (currentEdge.drawn >= 1) {
          currentEdge.drawn = 1;
          const targetNode = c.nodes[currentEdge.to];
          if (targetNode) {
            c.nodeFlashes.push({ x: targetNode.x, y: targetNode.y, r: 0, maxR: 26, alpha: 1 });
          }
          c.activeEdgeIdx++;
        }
      } else {
        c.phase = 'glowing';
        c.glowTimer = 0;
      }
    } else if (c.phase === 'glowing') {
      c.glowTimer++;
      if (c.glowTimer >= c.glowDuration) {
        c.phase = 'fading';
      }
    } else if (c.phase === 'fading') {
      c.fadeAlpha -= 0.009;
      if (c.fadeAlpha <= 0) {
        constellations.splice(ci, 1);
        continue;
      }
    }

    const masterAlpha = easeInOutQuad(Math.max(0, c.fadeAlpha));
    const glowPulse = c.phase === 'glowing' ? Math.sin((c.glowTimer / c.glowDuration) * Math.PI) : 0;

    for (let ei = 0; ei < c.edges.length; ei++) {
      const edge = c.edges[ei];
      if (edge.drawn <= 0) continue;
      const sa = c.nodes[edge.from];
      const sb = c.nodes[edge.to];
      if (!sa || !sb) continue;

      const ax = (((sa.x + midShift) % w) + w) % w;
      const ay = sa.y;
      const bx = (((sb.x + midShift) % w) + w) % w;
      const by = sb.y;
      if (Math.abs(bx - ax) > w * 0.5) continue;

      const targetX = ax + (bx - ax) * easeInOutQuad(edge.drawn);
      const targetY = ay + (by - ay) * easeInOutQuad(edge.drawn);

      ctx.save();
      ctx.shadowColor = `rgba(${palette.glowRgb}, ${(0.65 + glowPulse * 0.35).toFixed(2)})`;
      ctx.shadowBlur = 5 + glowPulse * 6;
      ctx.strokeStyle = `rgba(${palette.glowRgb}, ${(masterAlpha * (0.60 + glowPulse * 0.35 + (c.isNearMouse ? 0.25 : 0))).toFixed(3)})`;
      ctx.lineWidth = (c.isNearMouse ? 1.8 : 1.35) + glowPulse * 0.3;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      ctx.restore();

      if (edge.drawn >= 0.98) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${(masterAlpha * (0.35 + glowPulse * 0.45)).toFixed(3)})`;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      if (edge.drawn < 1 && c.phase === 'drawing') {
        const headGlow = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, 13);
        headGlow.addColorStop(0, '#FFFFFF');
        headGlow.addColorStop(0.35, `rgba(${palette.glowRgb}, 0.90)`);
        headGlow.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        drawFourPointStar(ctx, targetX, targetY, 3.8, frame * 0.08);
      }
    }

    for (let fi = c.nodeFlashes.length - 1; fi >= 0; fi--) {
      const fl = c.nodeFlashes[fi];
      fl.r += 1.4;
      fl.alpha = Math.max(0, 1 - fl.r / fl.maxR);
      if (fl.alpha <= 0) {
        c.nodeFlashes.splice(fi, 1);
        continue;
      }
      const flx = (((fl.x + midShift) % w) + w) % w;
      ctx.save();
      ctx.shadowColor = `rgba(${palette.glowRgb}, 0.75)`;
      ctx.shadowBlur = 5;
      ctx.strokeStyle = `rgba(${palette.glowRgb}, ${(fl.alpha * masterAlpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(flx, fl.y, fl.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let ni = 0; ni < c.nodes.length; ni++) {
      const s = c.nodes[ni];
      const nx = (((s.x + midShift) % w) + w) % w;
      const ny = s.y;
      const nodeGlowAlpha = (masterAlpha * (0.35 + glowPulse * 0.45 + (c.isNearMouse ? 0.30 : s.isPrimary ? 0.20 : 0.05))).toFixed(3);
      const glowR = s.size * (s.isPrimary ? 5.5 : 4.4) * (1 + glowPulse * 0.35);
      const nodeGlow = ctx.createRadialGradient(nx, ny, 0, nx, ny, glowR);
      nodeGlow.addColorStop(0, `rgba(${palette.glowRgb}, ${nodeGlowAlpha})`);
      nodeGlow.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
      ctx.fillStyle = nodeGlow;
      ctx.beginPath();
      ctx.arc(nx, ny, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = Math.max(0.04, Math.min(1, masterAlpha * (s.isPrimary ? 1.0 : 0.90)));
      ctx.fillStyle = s.isPrimary ? palette.glowCore : s.color;
      s.rotation += s.rotationSpeed;
      drawFourPointStar(ctx, nx, ny, s.size * (s.isPrimary ? 1.25 : 1.05) * (1 + glowPulse * 0.2), s.rotation);
    }
  }
}

export function renderAstrolabeResonance({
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
}) {
  const resonanceTargets = [];
  const maxDist = 220;
  const wrapSpan = w + 240;
  const midShift = currentParallaxX * 0.45;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.isStar) continue;
    const px = (((p.x + currentParallaxX * (p.depth || 0.85) + 120) % wrapSpan) + wrapSpan) % wrapSpan - 120;
    if (activeMoonInfo && Math.hypot(px - activeMoonInfo.x, p.y - activeMoonInfo.y) < activeMoonInfo.radius * 1.02) {
      continue;
    }
    const dist = Math.hypot(px - mouseX, p.y - mouseY);
    if (dist < maxDist) {
      resonanceTargets.push({ x: px, y: p.y, dist });
    }
  }

  for (const c of constellations) {
    for (const n of c.nodes) {
      const nx = (((n.x + midShift) % w) + w) % w;
      if (activeMoonInfo && Math.hypot(nx - activeMoonInfo.x, n.y - activeMoonInfo.y) < activeMoonInfo.radius * 1.02) {
        continue;
      }
      const dist = Math.hypot(nx - mouseX, n.y - mouseY);
      if (dist < maxDist) {
        resonanceTargets.push({ x: nx, y: n.y, dist });
      }
    }
  }

  resonanceTargets.sort((a, b) => a.dist - b.dist);
  const links = resonanceTargets.slice(0, 4);

  ctx.save();
  ctx.shadowColor = `rgba(${palette.glowRgb}, 0.65)`;
  ctx.shadowBlur = 4;
  for (const link of links) {
    const alpha = (1 - link.dist / maxDist) * (isDark ? 0.50 : 0.40);
    ctx.strokeStyle = `rgba(${palette.glowRgb}, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(mouseX, mouseY);
    ctx.lineTo(link.x, link.y);
    ctx.stroke();
  }

  const curGlow = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 14);
  curGlow.addColorStop(0, '#FFFFFF');
  curGlow.addColorStop(0.35, `rgba(${palette.glowRgb}, 0.70)`);
  curGlow.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
  ctx.fillStyle = curGlow;
  ctx.beginPath();
  ctx.arc(mouseX, mouseY, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.40)`;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(mouseX, mouseY, 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = palette.glowCore;
  ctx.globalAlpha = 0.95;
  drawFourPointStar(ctx, mouseX, mouseY, 3.8, frame * 0.03);
  ctx.restore();
}
