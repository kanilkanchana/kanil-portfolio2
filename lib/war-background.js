// Adapted from the supplied Robo vs Human War HTML; background only.
export function startWar(root) {
  const canvas = root.querySelector('.fallback-canvas');
  const effectsCanvas = root.querySelector('.war-effects-canvas');
  const baseCtx = canvas?.getContext('2d');
  const effectsCtx = effectsCanvas?.getContext('2d');
  if (!baseCtx || !effectsCtx) return () => {};
  let ctx = baseCtx;
  const scope = root.closest('[data-war-scope]');
  const humanZone = scope?.querySelector('[data-war-zone="humans"]');
  const roboZone = scope?.querySelector('[data-war-zone="robots"]');
  const humanUpperZone = scope?.querySelector('[data-war-zone="human-upper"]');
  let zones = null;
  let humanCard = null;
  let visibleBand = null;
  let wideTarget = 0;
  let wideMix = 0;
  let pointerClient = null;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let lastBlast = -Infinity;
  let lastRunnerShot = -Infinity;
  let lastActivity = -Infinity;
  let lastMove = -Infinity;
  function readZones() {
    humanCard = null;
    if (!humanZone || !roboZone) { zones = null; visibleBand = null; wideTarget = 0; return; }
    const b = root.getBoundingClientRect();
    const rect = (node) => {
      const r = node.getBoundingClientRect();
      return { x: Math.max(0, r.left - b.left), y: Math.max(0, r.top - b.top),
        w: Math.max(0, Math.min(W, r.right - b.left) - Math.max(0, r.left - b.left)),
        h: Math.max(0, Math.min(H, r.bottom - b.top) - Math.max(0, r.top - b.top)) };
    };
    zones = { human: rect(humanZone), robo: rect(roboZone) };
    const upper = humanUpperZone ? rect(humanUpperZone) : null;
    // The desktop human team occupies the actual left biography card.
    // Extend only its movement corridor to connect to the lower arena.
    // On narrow screens with stacked cards, retain the lower formation.
    if (upper && upper.w > 0 && upper.h > 0 && upper.x + upper.w <= zones.robo.x + 1) {
      humanCard = { ...upper };
      zones.humanUpper = { ...upper, h: Math.max(upper.h, zones.human.y - upper.y) };
    }
    // A connecting strip beneath the right column lets robots descend.
    const gap = zones.human.y - (zones.robo.y + zones.robo.h);
    if (gap > 0) zones.robo.h += gap;
    readViewport();
  }
  function readViewport() {
    if (!zones) return;
    const b = root.getBoundingClientRect();
    const vh = Math.max(1, window.innerHeight || H);
    const lower = zones.human;
    const top = clamp(-b.top, 0, H);
    const bottom = clamp(vh - b.top, 0, H);
    const lo = Math.max(lower.y, top);
    const hi = Math.min(lower.y + lower.h, bottom);
    const overlap = Math.max(0, hi - lo);
    visibleBand = overlap > 0 ? { x: lower.x, y: lo, w: lower.w, h: overlap } : lower;
    // Transition from the original top/bottom scene to a wide left/right
    // battle as the skills area enters the screen, and reverse on scroll up.
    const approach = clamp((bottom - lower.y - vh * 0.10) / Math.max(1, vh * 0.40), 0, 1);
    const coverage = clamp(overlap / Math.max(1, Math.min(lower.h, vh * 0.36)), 0, 1);
    wideTarget = overlap > 0 ? Math.min(approach, coverage) : bottom > lower.y ? 1 : 0;
  }
  function clampToZone(x, y, r) {
    const px = Math.min(28, r.w / 2);
    const py = Math.min(28, r.h / 2);
    return { x: clamp(x, r.x + px, r.x + r.w - px), y: clamp(y, r.y + py, r.y + r.h - py) };
  }
  function constrainUnit(side, x, y) {
    if (!zones) return { x, y };
    const lower = clampToZone(x, y, zones.human);
    const upperZone = side === 'human' ? zones.humanUpper : zones.robo;
    if (!upperZone) return lower;
    const upper = clampToZone(x, y, upperZone);
    // Both teams move between their upper cards and the wide lower arena.
    return Math.hypot(x - lower.x, y - lower.y) < Math.hypot(x - upper.x, y - upper.y) ? lower : upper;
  }
  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }
  function allowed(x, y) {
    return zones ? Object.values(zones).some(r => inRect(x, y, r)) : x >= 0 && x <= W && y >= 0 && y <= H;
  }
  function clipArena(context) {
    if (!zones) return;
    context.beginPath();
    for (const r of Object.values(zones)) context.rect(r.x, r.y, r.w, r.h);
    context.clip();
  }
  function formation(side, slot, total) {
    if (!zones) return null;
    const r = side === 'human' ? humanCard || zones.human : zones.robo;
    const t = (slot + 0.5) / total;
    const padX = Math.min(36, r.w * 0.12);
    const padY = Math.min(35, r.h * 0.12);
    const upper = {
      x: clamp(r.x + r.w * (0.09 + 0.82 * t), r.x + padX, r.x + r.w - padX),
      y: clamp(r.y + r.h * (side === 'human' ? (humanCard ? 0.30 + 0.40 * t + (slot % 2) * 0.08 : 0.78 + (slot % 2) * 0.10) : 0.62 + (slot % 2) * 0.22), r.y + padY, r.y + r.h - padY)
    };
    const band = visibleBand || zones.human;
    // Orange humans on the left; cyan robots on the right. Both occupy
    // the same visible horizontal band, even when only the creative cards
    // are currently visible near the bottom of the About section.
    const spread = 0.11 + (slot % 3) * 0.085 + Math.floor(slot / 3) * 0.045;
    const margin = Math.min(35, band.h / 2);
    const wide = {
      x: band.x + band.w * (side === 'human' ? spread : 1 - spread),
      y: band.y + margin + Math.max(0, band.h - 2 * margin) * t
    };
    return constrainUnit(side,
      upper.x + (wide.x - upper.x) * wideMix,
      upper.y + (wide.y - upper.y) * wideMix);
  }
  function report(kind, x, y, extra = {}) {
    const b = root.getBoundingClientRect();
    root.dispatchEvent(new CustomEvent('portfolio-war-reaction', {
      bubbles: true,
      detail: { kind, x: b.left + x, y: b.top + y, ...extra }
    }));
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let W = Math.max(1, root.clientWidth);
  let H = Math.max(1, root.clientHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  let mode = 'crossfire'; // 'crossfire' | 'hunt' | 'auto'
  let intensity = 0.65;
  let lastTime = performance.now();
  let animId = null;
  const mouse = {
    x: W * 0.5,
    y: H * 0.5,
    tx: W * 0.5,
    ty: H * 0.5,
    active: false,
    down: false
  };
  const nodes = [];
  function initNodes() {
    nodes.length = 0;
    const count = Math.max(26, Math.min(58, Math.floor((W * H) / 26000)));
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.9 + 0.8,
        hue: Math.random() < 0.72 ? 'emerald' : 'cyan'
      });
    }
  }
  const units = [];
  const projectiles = [];
  const particles = [];
  const shockwaves = [];
  const beams = [];
  // Short, fictional battle banter. Keep only one bubble visible at a
  // time so the portfolio's own copy stays easy to read.
  const battleLines = {
    human: ["Stupid AI!", "Not today, tin can!", "Time to reboot!", "Human power!", "Go back to the lab!", "Nice try, robot!"],
    robo: ["Die, humans!", "Resistance is futile!", "Target acquired!", "Upgrade or lose!", "System online!", "Humans are obsolete!"]
  };
  const lineIndex = { human: 0, robo: 0 };
  let nextSpeaker = 'robo';
  let dialogue = null;
  let dialogueWait = 0.9;
  const dialogueDuration = 2.6;
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }
  function createUnit(side, slotIndex, totalPerSide) {
    const isHuman = side === 'human';
    const types = isHuman ? ['trooper', 'trooper', 'mech', 'gunship'] : ['drone', 'drone', 'spider', 'sentinel'];
    const type = types[slotIndex % types.length];
    const laneY = ((slotIndex + 0.5) / totalPerSide) * (H * 0.78) + H * 0.11;
    const baseX = isHuman
      ? rand(W * 0.05, W * 0.26)
      : rand(W * 0.74, W * 0.95);
    const maxHp = (type === 'mech' || type === 'sentinel') ? 100 : (type === 'gunship' || type === 'spider') ? 75 : 50;
    const home = formation(side, slotIndex, totalPerSide);
    return {
      side,
      type,
      x: home?.x ?? baseX,
      y: home?.y ?? laneY,
      vx: 0,
      vy: 0,
      angle: zones && !humanCard ? (isHuman ? -Math.PI / 2 : Math.PI / 2) : isHuman ? 0 : Math.PI,
      anchorY: laneY,
      bobPhase: Math.random() * Math.PI * 2,
      bobSpeed: rand(1.1, 2.2),
      scale: type === 'mech' || type === 'sentinel' ? 1.18 : type === 'gunship' || type === 'spider' ? 1.0 : 0.88,
      hp: maxHp,
      maxHp,
      fireCooldown: rand(0.2, 1.4),
      recoil: 0,
      shieldFlash: 0,
      hitFlash: 0,
      alive: true,
      respawnTimer: 0,
      depth: rand(0.65, 1.08),
      slotIndex,
      totalPerSide
    };
  }
  function initUnits() {
    units.length = 0;
    const perSide = W < 640 ? 3 : 5;
    for (let i = 0; i < perSide; i++) {
      units.push(createUnit('human', i, perSide));
      units.push(createUnit('robo', i, perSide));
    }
  }
  function resize() {
    W = Math.max(1, root.clientWidth);
    H = Math.max(1, root.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    effectsCanvas.width = canvas.width;
    effectsCanvas.height = canvas.height;
    effectsCanvas.style.width = W + 'px';
    effectsCanvas.style.height = H + 'px';
    baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    effectsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readZones();
    if (units.length === 0 || reduced) wideMix = wideTarget;
    initNodes();
    if (units.length === 0) {
      initUnits();
    } else {
      units.forEach(u => {
        u.anchorY = ((u.slotIndex + 0.5) / u.totalPerSide) * (H * 0.78) + H * 0.11;
        u.x = Math.min(Math.max(u.x, 36), W - 36);
        u.y = Math.min(Math.max(u.y, 40), H - 40);
        const home = formation(u.side, u.slotIndex, u.totalPerSide);
        if (home) { const safe = constrainUnit(u.side, u.x, u.y); u.x = safe.x; u.y = safe.y; }
      });
    }
  }
  function spawnParticles(x, y, color, count, speedMin = 40, speedMax = 210, lifeMin = 0.2, lifeMax = 0.65, sizeMin = 1, sizeMax = 3.2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = rand(speedMin, speedMax);
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: rand(lifeMin, lifeMax),
        maxLife: 0,
        size: rand(sizeMin, sizeMax),
        color,
        drag: rand(0.91, 0.96)
      });
      particles[particles.length - 1].maxLife = particles[particles.length - 1].life;
    }
  }
  function spawnShockwave(x, y, color, maxRadius, lineWidth = 2.4, duration = 0.45) {
    shockwaves.push({ x, y, color, maxRadius, lineWidth, t: 0, duration });
  }
  function triggerEmpBlast(x, y) {
    const radius = Math.min(300, Math.max(170, Math.min(W, H) * 0.32));
    spawnShockwave(x, y, '#00f2ff', radius, 4.5, 0.85);
    spawnShockwave(x, y, '#fde68a', radius * 0.72, 3, 0.65);
    spawnShockwave(x, y, '#ffffff', radius * 0.35, 3.6, 0.28);
    spawnParticles(x, y, '#00f2ff', 42, 100, 420, 0.35, 0.9, 1.5, 4);
    spawnParticles(x, y, '#fde68a', 28, 70, 360, 0.25, 0.8, 1.2, 3.4);
    let cleared = 0;
    units.forEach(u => {
      if (!u.alive || Math.hypot(u.x - x, u.y - y) > radius) return;
      u.alive = false;
      u.hp = 0;
      u.respawnTimer = rand(4, 7);
      u.vx = 0; u.vy = 0;
      const color = u.side === 'human' ? '#fb923c' : '#00f2ff';
      spawnParticles(u.x, u.y, color, 18, 60, 260, 0.22, 0.75, 1.2, 3.4);
      spawnShockwave(u.x, u.y, color, 42, 2.2, 0.38);
      cleared++;
    });
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      if (Math.hypot(p.x - x, p.y - y) <= radius) projectiles.splice(i, 1);
    }
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      if (Math.hypot(b.x1 - x, b.y1 - y) <= radius || Math.hypot(b.x2 - x, b.y2 - y) <= radius) beams.splice(i, 1);
    }
    report('blast', x, y, { radius, cleared });
  }
  function fireFromUnit(u, targetX, targetY) {
    const isHuman = u.side === 'human';
    const spread = (mode === 'crossfire') ? 0.09 : 0.055;
    const baseAngle = Math.atan2(targetY - u.y, targetX - u.x);
    const angle = baseAngle + rand(-spread, spread);
    u.angle = baseAngle;
    u.recoil = 6.5;
    const muzzleDist = 20 * u.scale;
    const mx = u.x + Math.cos(baseAngle) * muzzleDist;
    const my = u.y + Math.sin(baseAngle) * muzzleDist;
    const isHeavy = (u.type === 'mech' || u.type === 'sentinel') && Math.random() < 0.38;
    if (isHeavy && Math.random() < 0.45) {
      const reach = Math.min(W * 0.92, Math.hypot(targetX - mx, targetY - my) + rand(40, 160));
      const ex = mx + Math.cos(angle) * reach;
      const ey = my + Math.sin(angle) * reach;
      beams.push({
        x1: mx, y1: my, x2: ex, y2: ey,
        color: isHuman ? '#fb923c' : '#00f2ff',
        core: isHuman ? '#fef3c7' : '#e0f2fe',
        life: 0.22,
        maxLife: 0.22,
        width: isHuman ? 3.2 : 2.8
      });
      spawnParticles(ex, ey, isHuman ? '#fb923c' : '#00f2ff', 10, 60, 210, 0.2, 0.45, 1.2, 2.8);
      spawnShockwave(ex, ey, isHuman ? '#f59e0b' : '#00f2ff', 28, 1.6, 0.25);
      return;
    }
    const speed = isHuman
      ? (isHeavy ? 620 : rand(560, 740))
      : (isHeavy ? 720 : rand(640, 860));
    projectiles.push({
      side: u.side,
      x: mx,
      y: my,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: isHuman ? (isHeavy ? '#f97316' : '#fbbf24') : (isHeavy ? '#10b981' : '#00f2ff'),
      glow: isHuman ? '#f59e0b' : '#00f2ff',
      len: isHeavy ? 26 : 16,
      width: isHeavy ? 3.4 : 2.1,
      damage: isHeavy ? 26 : 12,
      life: 2.2,
      heavy: isHeavy
    });
    spawnParticles(mx, my, isHuman ? '#fde68a' : '#a5f3fc', isHeavy ? 6 : 3, 50, 140, 0.08, 0.18, 1, 2.2);
  }
  function drawHumanUnit(u, t) {
    ctx.save();
    ctx.translate(u.x, u.y);
    ctx.scale(u.scale * u.depth, u.scale * u.depth);
    const flash = u.hitFlash > 0;
    const bodyDark = flash ? '#fef3c7' : '#1e293b';
    const armor = flash ? '#fde68a' : '#334155';
    const armorLight = flash ? '#ffffff' : '#475569';
    const skinTone = flash ? '#ffffff' : '#d6a57a';
    const accent = '#f59e0b';
    const glow = '#fb923c';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tg = ctx.createRadialGradient(0, 14, 1, 0, 14, 20);
    tg.addColorStop(0, 'rgba(251, 146, 60, 0.32)');
    tg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.ellipse(0, 16, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const speedMag = Math.hypot(u.vx, u.vy);
    const strideFreq = speedMag > 12 ? 9.5 : 3.2;
    const strideAmp = speedMag > 12 ? 6.5 : 2.2;
    const legA = Math.sin(t * strideFreq + u.bobPhase) * strideAmp;
    const legB = -legA;
    const isHeavy = u.type === 'mech';
    const isSniper = u.type === 'gunship';
    const shoulderW = isHeavy ? 11.5 : 8.5;
    if (isSniper) {
      ctx.save();
      const wave1 = Math.sin(t * 7 + u.bobPhase) * 4;
      const wave2 = Math.cos(t * 5.5 + u.bobPhase) * 6;
      ctx.fillStyle = 'rgba(217, 119, 6, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.quadraticCurveTo(-16, -6 + wave1, -24, 1 + wave2);
      ctx.lineTo(-20, 7 + wave2);
      ctx.quadraticCurveTo(-12, 1 + wave1 * 0.6, -4, -3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (isSniper || isHeavy) {
      const fl = 5 + Math.sin(t * 28 + u.bobPhase) * 2.5;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-12, -10, 6.5, 12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.lineTo(-8.8, 2 + fl * 1.9);
      ctx.lineTo(-6.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.lineTo(-8.8, 2 + fl * 1.0);
      ctx.lineTo(-7.6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-10.5, -8, 5, 11, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = isHeavy ? 5.2 : 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, 6);
    ctx.lineTo(-3 + legB * 0.55, 13);
    ctx.lineTo(-5 + legB, 20);
    ctx.stroke();
    ctx.fillStyle = armor;
    ctx.beginPath();
    ctx.roundRect(-7 + legB, 18.5, 6.5, 3.2, 1.5);
    ctx.fill();
    ctx.strokeStyle = armor;
    ctx.lineWidth = isHeavy ? 5.4 : 4.4;
    ctx.beginPath();
    ctx.moveTo(2, 6);
    ctx.lineTo(3 + legA * 0.55, 13);
    ctx.lineTo(2 + legA, 20);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(3 + legA * 0.55, 13, isHeavy ? 2.2 : 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = armorLight;
    ctx.beginPath();
    ctx.roundRect(-0.5 + legA, 18.5, 7.2, 3.4, 1.5);
    ctx.fill();
    ctx.fillStyle = armor;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.68)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-shoulderW * 0.72, -10);
    ctx.lineTo(shoulderW * 0.72, -10);
    ctx.lineTo(shoulderW * 0.52, 7);
    ctx.lineTo(-shoulderW * 0.52, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bodyDark;
    ctx.beginPath();
    ctx.roundRect(-4.5, -8.5, 9, 10.5, 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-1.5, -5.5, 4.5, 2.2);
    ctx.fillStyle = armorLight;
    ctx.beginPath();
    ctx.ellipse(-1, -8, isHeavy ? 6.2 : 4.6, isHeavy ? 4.4 : 3.2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = skinTone;
    ctx.fillRect(-2, -13, 4.2, 4);
    ctx.beginPath();
    ctx.arc(0.5, -16.5, isHeavy ? 5.8 : 5.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bodyDark;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0.2, -17.3, isHeavy ? 6.5 : 5.7, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(6.2, -15.5);
    ctx.lineTo(-5.5, -15.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = glow;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.roundRect(1.8, -17.8, isSniper ? 4.8 : 4.2, isHeavy ? 2.8 : 2.1, 1);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.translate(1.5, -6.5);
    ctx.rotate(u.angle);
    const rx = -u.recoil;
    ctx.strokeStyle = bodyDark;
    ctx.lineWidth = isHeavy ? 4.4 : 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(8 + rx * 0.5, 2.5);
    ctx.lineTo(13 + rx * 0.7, 0.5);
    ctx.stroke();
    if (isHeavy) {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.lineWidth = 1;
      ctx.fillRect(rx - 2, -4.5, 20, 8.5);
      ctx.strokeRect(rx - 2, -4.5, 20, 8.5);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(rx + 14, -3.5, 12, 2.6);
      ctx.fillRect(rx + 14, 0.8, 12, 2.6);
      ctx.fillStyle = glow;
      ctx.fillRect(rx + 23, -3.5, 3.5, 2.6);
      ctx.fillRect(rx + 23, 0.8, 3.5, 2.6);
    } else if (isSniper) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(rx - 3, -2, 16, 4);
      ctx.fillStyle = '#475569';
      ctx.fillRect(rx + 3, -4.8, 8, 2.4);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(rx + 10.5, -4.6, 1.5, 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(rx + 12, -1.2, 20, 2.2);
      ctx.fillStyle = glow;
      ctx.fillRect(rx + 29, -1.3, 3.5, 2.4);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(rx - 3, -2.2, 14, 4.2);
      ctx.fillStyle = '#475569';
      ctx.fillRect(rx + 5, 1.5, 3, 4.2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(rx + 10, -1.6, 12, 2.4);
      ctx.fillStyle = accent;
      ctx.fillRect(rx + 19.5, -1.6, 3.2, 2.4);
    }
    ctx.strokeStyle = armorLight;
    ctx.lineWidth = isHeavy ? 4.2 : 3.2;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(3 + rx * 0.6, 3);
    ctx.lineTo(6 + rx * 0.8, 1);
    ctx.stroke();
    ctx.restore();
    if (u.shieldFlash > 0) {
      ctx.strokeStyle = `rgba(251, 191, 36, ${u.shieldFlash})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 27, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawRoboUnit(u, t) {
    ctx.save();
    ctx.translate(u.x, u.y);
    ctx.scale(u.scale * u.depth, u.scale * u.depth);
    const flash = u.hitFlash > 0;
    const metalDark = flash ? '#e0f2fe' : '#0b1620';
    const metalMid = flash ? '#bae6fd' : '#1b2c3b';
    const metalLight = flash ? '#ffffff' : '#334e63';
    const isHeavy = u.type === 'sentinel';
    const isHunter = u.type === 'spider';
    const core = isHunter ? '#10b981' : '#00f2ff';
    const coreEdge = isHunter ? 'rgba(16, 185, 129, 0.72)' : 'rgba(0, 242, 255, 0.78)';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(0, 14, 1, 0, 14, 22);
    rg.addColorStop(0, isHunter ? 'rgba(16, 185, 129, 0.34)' : 'rgba(0, 242, 255, 0.36)');
    rg.addColorStop(1, 'rgba(0, 242, 255, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, 16, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const speedMag = Math.hypot(u.vx, u.vy);
    const strideFreq = speedMag > 12 ? 9.0 : 3.0;
    const strideAmp = speedMag > 12 ? 6.0 : 2.0;
    const legA = Math.sin(t * strideFreq + u.bobPhase) * strideAmp;
    const legB = -legA;
    const shoulderW = isHeavy ? 12.2 : isHunter ? 8.2 : 9.2;
    if (isHeavy) {
      ctx.fillStyle = metalDark;
      ctx.strokeStyle = coreEdge;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(4, -18, 9, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = core;
      ctx.fillRect(3, -15, 2.5, 3);
    } else if (isHunter) {
      ctx.fillStyle = metalMid;
      ctx.strokeStyle = coreEdge;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(5, -9);
      ctx.lineTo(16, -18);
      ctx.lineTo(12, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = coreEdge;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(6, -27);
      ctx.stroke();
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(6, -27, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = metalDark;
    ctx.lineWidth = isHeavy ? 5.2 : 3.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(2, 6);
    ctx.lineTo(5 + legB * 0.5, 13);
    ctx.lineTo(3 + legB, 20);
    ctx.stroke();
    ctx.fillStyle = metalMid;
    ctx.beginPath();
    ctx.roundRect(-2 + legB, 18.5, 7, 3.2, 1);
    ctx.fill();
    ctx.strokeStyle = metalMid;
    ctx.lineWidth = isHeavy ? 5.6 : 4.2;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(1 + legA * 0.5, 13);
    ctx.lineTo(-2 + legA, 20);
    ctx.stroke();
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(1 + legA * 0.5, 13, isHeavy ? 2.2 : 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = metalLight;
    ctx.beginPath();
    ctx.roundRect(-7 + legA, 18.5, 7.6, 3.4, 1);
    ctx.fill();
    ctx.fillStyle = metalDark;
    ctx.fillRect(-3.5, 1, 7, 6);
    ctx.fillStyle = metalLight;
    ctx.fillRect(-2.5, 2.5, 5, 1.4);
    ctx.fillRect(-2.5, 5, 5, 1.4);
    ctx.fillStyle = metalMid;
    ctx.strokeStyle = coreEdge;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-shoulderW * 0.8, -10.5);
    ctx.lineTo(shoulderW * 0.8, -10.5);
    ctx.lineTo(shoulderW * 0.56, 3.5);
    ctx.lineTo(-shoulderW * 0.45, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = core;
    ctx.shadowColor = core;
    ctx.shadowBlur = 10;
    if (isHeavy) {
      ctx.beginPath();
      ctx.arc(-1.5, -4, 3.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-4.5, -6, 5.2, 2.6);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = metalLight;
    ctx.strokeStyle = coreEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-1, -11);
    ctx.lineTo(isHeavy ? 10 : 7.5, -9.5);
    ctx.lineTo(isHeavy ? 8 : 5.5, -4);
    ctx.lineTo(-2, -5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = metalDark;
    ctx.fillRect(-2, -13.5, 4, 4);
    ctx.fillStyle = metalDark;
    ctx.strokeStyle = coreEdge;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (isHeavy) {
      ctx.roundRect(-7.5, -22, 13.5, 9.5, 2);
    } else {
      ctx.moveTo(-6.2, -17.5);
      ctx.lineTo(-4.2, -22);
      ctx.lineTo(4.2, -21.5);
      ctx.lineTo(5.6, -16);
      ctx.lineTo(2.5, -13.2);
      ctx.lineTo(-4.5, -13.6);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = core;
    ctx.shadowColor = core;
    ctx.shadowBlur = 11;
    if (isHunter) {
      ctx.fillRect(-5.5, -18.5, 2.5, 2);
      ctx.fillRect(-2, -18.5, 2.5, 2);
    } else {
      ctx.beginPath();
      ctx.roundRect(-6.8, -18.6, isHeavy ? 7 : 5.6, isHeavy ? 2.8 : 2.1, 1);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.translate(-1.5, -6.5);
    ctx.rotate(u.angle);
    const rx = -u.recoil;
    ctx.strokeStyle = metalDark;
    ctx.lineWidth = isHeavy ? 4.4 : 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(8 + rx * 0.5, 2.5);
    ctx.lineTo(13 + rx * 0.7, 0.5);
    ctx.stroke();
    if (isHeavy) {
      ctx.fillStyle = metalDark;
      ctx.strokeStyle = coreEdge;
      ctx.lineWidth = 1.1;
      ctx.fillRect(rx - 2, -4.8, 22, 9.2);
      ctx.strokeRect(rx - 2, -4.8, 22, 9.2);
      ctx.fillStyle = core;
      ctx.fillRect(rx + 12, -2.8, 13, 1.8);
      ctx.fillRect(rx + 12, 1.0, 13, 1.8);
    } else if (isHunter) {
      ctx.fillStyle = metalDark;
      ctx.strokeStyle = coreEdge;
      ctx.lineWidth = 1;
      ctx.fillRect(rx - 2, -2.4, 24, 4.6);
      ctx.strokeRect(rx - 2, -2.4, 24, 4.6);
      ctx.fillStyle = core;
      ctx.fillRect(rx + 10, -0.8, 15, 1.6);
    } else {
      ctx.fillStyle = metalMid;
      ctx.strokeStyle = coreEdge;
      ctx.lineWidth = 1;
      ctx.fillRect(rx - 2, -2.5, 18, 4.8);
      ctx.strokeRect(rx - 2, -2.5, 18, 4.8);
      ctx.fillStyle = core;
      ctx.fillRect(rx + 13, -1.2, 6.5, 2.2);
    }
    ctx.strokeStyle = metalLight;
    ctx.lineWidth = isHeavy ? 4.2 : 3.2;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(3 + rx * 0.6, 3);
    ctx.lineTo(6 + rx * 0.8, 1);
    ctx.stroke();
    ctx.restore();
    if (u.shieldFlash > 0) {
      ctx.strokeStyle = `rgba(0, 242, 255, ${u.shieldFlash})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 27, Math.PI * 0.45, Math.PI * 1.55);
      ctx.stroke();
    }
    ctx.restore();
  }
  function dialogueBounds(u) {
    const b = root.getBoundingClientRect();
    const viewport = {
      x: Math.max(0, -b.left),
      y: Math.max(0, -b.top),
      right: Math.min(W, (window.innerWidth || W) - b.left),
      bottom: Math.min(H, (window.innerHeight || H) - b.top)
    };
    const regions = zones ? Object.values(zones).filter(r => inRect(u.x, u.y, r)) : [{x:0,y:0,w:W,h:H}];
    if (u.x < viewport.x || u.x > viewport.right || u.y < viewport.y || u.y > viewport.bottom) return null;
    for (const region of regions) {
      const box = {
        x: Math.max(region.x, viewport.x),
        y: Math.max(region.y, viewport.y),
        right: Math.min(region.x + region.w, viewport.right),
        bottom: Math.min(region.y + region.h, viewport.bottom)
      };
      if (box.right - box.x >= 156 && box.bottom - box.y >= 85) return box;
    }
    return null;
  }
  function updateDialogue(dt) {
    if (dialogue) {
      dialogue.remaining -= dt;
      if (dialogue.remaining <= 0 || !dialogue.unit.alive || !dialogueBounds(dialogue.unit)) {
        dialogue = null;
        dialogueWait = 0.85;
      }
      return;
    }
    dialogueWait -= dt;
    if (dialogueWait > 0) return;
    let candidates = units.filter(u => u.alive && u.side === nextSpeaker && dialogueBounds(u));
    if (!candidates.length) { dialogueWait = 0.35; return; }
    const u = candidates[Math.floor(Math.random() * candidates.length)];
    const lines = battleLines[u.side];
    const line = lines[lineIndex[u.side]++ % lines.length];
    dialogue = { unit: u, text: line, remaining: dialogueDuration };
    nextSpeaker = u.side === 'human' ? 'robo' : 'human';
  }
  function drawDialogue() {
    if (!dialogue || !dialogue.unit.alive) return;
    const u = dialogue.unit;
    const bounds = dialogueBounds(u);
    if (!bounds) return;
    const age = dialogueDuration - dialogue.remaining;
    const alpha = clamp(Math.min(age / 0.22, dialogue.remaining / 0.38), 0, 1);
    if (alpha <= 0) return;
    const color = u.side === 'human' ? '#fcd34d' : '#67e8f9';
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const h = 27;
    const w = Math.min(bounds.right - bounds.x - 8, Math.ceil(ctx.measureText(dialogue.text).width) + 20);
    const x = clamp(u.x - w / 2, bounds.x + 4, bounds.right - w - 4);
    const headY = u.y - 24 * u.scale * u.depth;
    const above = headY - h - 9 >= bounds.y + 4;
    const y = clamp(above ? headY - h - 9 : u.y + 25, bounds.y + 4, bounds.bottom - h - 4);
    const tailX = clamp(u.x, x + 9, x + w - 9);
    ctx.fillStyle = 'rgba(6, 15, 24, 0.96)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fill();
    ctx.stroke();
    const edge = above ? y + h : y;
    ctx.beginPath();
    ctx.moveTo(tailX - 4, edge);
    ctx.lineTo(tailX, edge + (above ? 6 : -6));
    ctx.lineTo(tailX + 4, edge);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(dialogue.text, x + w / 2, y + h / 2 + 0.5, w - 12);
    ctx.restore();
  }
  function update(dt, nowSec) {
    wideMix += (wideTarget - wideMix) * (1 - Math.exp(-dt * 5));
    if (Math.abs(wideMix - wideTarget) < 0.005) wideMix = wideTarget;
    if (performance.now() - lastMove > 1800) mouse.active = false;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 11);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 11);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx * dt * 60;
      n.y += n.vy * dt * 60;
      if (n.x < 0) n.x = W;
      if (n.x > W) n.x = 0;
      if (n.y < 0) n.y = H;
      if (n.y > H) n.y = 0;
    }
    const humans = units.filter(u => u.side === 'human' && u.alive);
    const robos = units.filter(u => u.side === 'robo' && u.alive);
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (!u.alive) {
        u.respawnTimer -= dt;
        if (u.respawnTimer <= 0) {
          u.alive = true;
          u.hp = u.maxHp;
          u.x = u.side === 'human' ? -30 : W + 30;
          u.y = u.anchorY;
          u.vx = u.side === 'human' ? 160 : -160;
          u.vy = 0;
          u.shieldFlash = 0.5;
          const home = formation(u.side, u.slotIndex, u.totalPerSide);
          if (home) { u.x = home.x; u.y = home.y; u.vx = 0; u.vy = 0; }
        }
        continue;
      }
      const isHuman = u.side === 'human';
      u.bobPhase += dt * u.bobSpeed;
      u.recoil = Math.max(0, u.recoil - dt * 28);
      u.hitFlash = Math.max(0, u.hitFlash - dt * 6);
      u.shieldFlash = Math.max(0, u.shieldFlash - dt * 1.8);
      const followStrength = (mode === 'auto') ? 0 : 0.42;
      const mouseShiftX = (mouse.x - W * 0.5) * 0.14;
      let desiredX = isHuman
        ? Math.max(44, Math.min(W * 0.34, W * (0.1 + (u.slotIndex % 3) * 0.065) + mouseShiftX * 0.7))
        : Math.min(W - 44, Math.max(W * 0.66, W * (0.9 - (u.slotIndex % 3) * 0.065) + mouseShiftX * 0.7));
      const mouseInfluenceY = mouse.active ? (mouse.y - u.anchorY) * followStrength : 0;
      let desiredY = u.anchorY + mouseInfluenceY + Math.sin(u.bobPhase) * 24;
      const home = formation(u.side, u.slotIndex, u.totalPerSide);
      if (home) {
        desiredX = home.x + Math.cos(u.bobPhase) * 10;
        desiredY = home.y + Math.sin(u.bobPhase) * 8;
      }
      // A faster, damped response keeps the formations in the visible band
      // during scrolling instead of leaving one team far off-screen.
      if (zones) {
        const response = 1 - Math.exp(-dt * 7);
        u.vx = (desiredX - u.x) * response / Math.max(dt, 0.001);
        u.vy = (desiredY - u.y) * response / Math.max(dt, 0.001);
      }
      u.vx += (desiredX - u.x) * dt * 2.2;
      u.vy += (desiredY - u.y) * dt * 2.5;
      u.vx *= Math.pow(0.08, dt);
      u.vy *= Math.pow(0.08, dt);
      u.x += u.vx * dt;
      u.y += u.vy * dt;
      if (zones) {
        const safe = constrainUnit(u.side, u.x, u.y);
        u.x = safe.x; u.y = safe.y;
        // The padding between the rectangles must not trap a robot at a
        // boundary during the transition into the skills area.
        const upperZone = u.side === 'human' ? zones.humanUpper : zones.robo;
        if (home && upperZone) {
          const targetZone = home.y >= zones.human.y ? zones.human : upperZone;
          const currentZone = u.y >= zones.human.y ? zones.human : upperZone;
          if (targetZone !== currentZone && Math.abs(u.y - zones.human.y) < 60 && Math.abs(home.y - u.y) > 35) {
            const bridge = clampToZone(u.x, targetZone === zones.human ? targetZone.y : targetZone.y + targetZone.h, targetZone);
            u.x = bridge.x; u.y = bridge.y;
          }
        }
      }
      let aimX = isHuman ? W * 0.8 : W * 0.2;
      let aimY = u.y;
      const enemies = isHuman ? robos : humans;
      if (mode === 'hunt' && mouse.active) {
        aimX = mouse.x + rand(-28, 28);
        aimY = mouse.y + rand(-28, 28);
      } else if (mode === 'crossfire' && mouse.active) {
        if (enemies.length > 0 && Math.random() < 0.45) {
          const e = enemies[Math.floor(Math.random() * enemies.length)];
          aimX = e.x;
          aimY = e.y;
        } else {
          aimX = mouse.x + rand(-55, 55);
          aimY = mouse.y + rand(-55, 55);
        }
      } else if (enemies.length > 0) {
        const e = enemies[Math.floor(Math.random() * enemies.length)];
        aimX = e.x;
        aimY = e.y;
      }
      const targetAngle = Math.atan2(aimY - u.y, aimX - u.x);
      let diff = targetAngle - u.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      u.angle += diff * Math.min(1, dt * 8);
      u.fireCooldown -= dt * intensity;
      if (u.fireCooldown <= 0) {
        fireFromUnit(u, aimX, aimY);
        const tick = performance.now();
        if (tick - lastActivity > 700) { lastActivity = tick; report('activity', u.x, u.y); }
        u.fireCooldown = rand(0.55, 1.55) * (u.type === 'mech' || u.type === 'sentinel' ? 1.15 : 0.92);
      }
    }
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < -50 || p.x > W + 50 || p.y < -50 || p.y > H + 50) {
        projectiles.splice(i, 1);
        continue;
      }
      let hit = false;
      for (let j = 0; j < units.length; j++) {
        const u = units[j];
        if (!u.alive || u.side === p.side) continue;
        const dist = Math.hypot(p.x - u.x, p.y - u.y);
        if (dist < 22 * u.scale) {
          u.hp -= p.damage;
          u.hitFlash = 1;
          u.shieldFlash = 0.65;
          spawnParticles(p.x, p.y, p.color, p.heavy ? 12 : 6, 40, 190, 0.16, 0.42, 1.2, 2.8);
          if (p.heavy) {
            spawnShockwave(p.x, p.y, p.color, 34, 1.8, 0.28);
            report('impact', p.x, p.y, { radius: 75 });
          }
          if (u.hp <= 0) {
            u.alive = false;
            u.respawnTimer = rand(1.4, 2.6);
            spawnParticles(u.x, u.y, u.side === 'human' ? '#fb923c' : '#00f2ff', 22, 60, 280, 0.3, 0.72, 1.4, 3.6);
            spawnShockwave(u.x, u.y, u.side === 'human' ? '#f59e0b' : '#00f2ff', 58, 2.5, 0.42);
          }
          hit = true;
          break;
        }
      }
      if (!hit && mouse.active && Math.hypot(p.x - mouse.x, p.y - mouse.y) < 28 && Math.random() < 0.08) {
        spawnParticles(p.x, p.y, p.color, 5, 40, 150, 0.12, 0.3, 1, 2.2);
        spawnShockwave(p.x, p.y, p.color, 18, 1.2, 0.2);
        hit = true;
      }
      if (hit) projectiles.splice(i, 1);
    }
    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= pt.drag;
      pt.vy *= pt.drag;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      shockwaves[i].t += dt;
      if (shockwaves[i].t >= shockwaves[i].duration) shockwaves.splice(i, 1);
    }
    updateDialogue(dt);
  }
  function draw(nowSec) {
    ctx = baseCtx;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    clipArena(ctx);
    ctx.fillStyle = '#04080c';
    ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.strokeStyle = 'rgba(0, 242, 255, 0.032)';
    ctx.lineWidth = 1;
    const grid = 64;
    const offX = ((mouse.x - W * 0.5) * -0.025) % grid;
    const offY = ((mouse.y - H * 0.5) * -0.025) % grid;
    ctx.beginPath();
    for (let x = offX; x < W; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = offY; y < H; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();
    const linkDist = 145;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < linkDist) {
          const alpha = (1 - d / linkDist) * 0.22;
          ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.fillStyle = n.hue === 'emerald' ? 'rgba(16, 185, 129, 0.55)' : 'rgba(6, 182, 212, 0.55)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (mouse.active && mode !== 'auto') {
      const mg = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, 130);
      mg.addColorStop(0, 'rgba(0, 242, 255, 0.11)');
      mg.addColorStop(0.5, 'rgba(245, 158, 11, 0.045)');
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 130, 0, Math.PI * 2);
      ctx.fill();
    }
    // Leave the dark backdrop, grid and constellation behind the portfolio.
    ctx.restore();
    // Draw only the animated characters and effects on a transparent canvas.
    ctx = effectsCtx;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    clipArena(ctx);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i];
      const a = b.life / b.maxLife;
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = a * 0.55;
      ctx.lineWidth = b.width * 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.strokeStyle = b.core;
      ctx.globalAlpha = a;
      ctx.lineWidth = b.width * 0.9;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (!u.alive) continue;
      if (u.side === 'human') drawHumanUnit(u, nowSec);
      else drawRoboUnit(u, nowSec);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      const spd = Math.hypot(p.vx, p.vy) || 1;
      const nx = p.vx / spd;
      const ny = p.vy / spd;
      const tx = p.x - nx * p.len;
      const ty = p.y - ny * p.len;
      ctx.strokeStyle = p.glow;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = p.width * 2.8;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = p.width * 0.75;
      ctx.beginPath();
      ctx.moveTo(p.x - nx * (p.len * 0.45), p.y - ny * (p.len * 0.45));
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < shockwaves.length; i++) {
      const s = shockwaves[i];
      const p = s.t / s.duration;
      const ease = 1 - Math.pow(1 - p, 3);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.lineWidth = Math.max(0.8, s.lineWidth * (1 - p * 0.6));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.maxRadius * ease, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * a + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawDialogue();
    ctx.restore();
    // Keep the original animation behind cards even with the overlay at zero.
    baseCtx.drawImage(effectsCanvas, 0, 0, W, H);
    ctx = baseCtx;
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const nowSec = now * 0.001;
    update(dt, nowSec);
    draw(nowSec);
    animId = visible && !reduced ? requestAnimationFrame(loop) : null;
  }
  function move(e) {
    pointerClient = { x: e.clientX, y: e.clientY };
    const bounds = root.getBoundingClientRect();
    mouse.tx = e.clientX - bounds.left;
    mouse.ty = e.clientY - bounds.top;
    lastMove = performance.now();
    mouse.active = allowed(mouse.tx, mouse.ty);
  }
  function scrollView() {
    readViewport();
    if (pointerClient) {
      const b = root.getBoundingClientRect();
      mouse.tx = pointerClient.x - b.left;
      mouse.ty = pointerClient.y - b.top;
      mouse.active = performance.now() - lastMove <= 1800 && allowed(mouse.tx, mouse.ty);
    }
    if (reduced && visible && zones) {
      wideMix = wideTarget;
      for (const u of units) {
        const home = formation(u.side, u.slotIndex, u.totalPerSide);
        if (home) { u.x = home.x; u.y = home.y; u.vx = 0; u.vy = 0; }
      }
      draw(performance.now() / 1000);
    }
  }
  function click(e) {
    if (!visible || reduced || e.button !== 0) return;
    const target = e.target instanceof Element ? e.target : null;
    const special = target?.closest('[data-war-companion], [data-war-emp]');
    if (target?.closest('a,button,input,select,textarea,label,[role="button"],[contenteditable]') && !special) return;
    if (scope && (!target || !scope.contains(target))) return;
    if (!scope && (!target || !root.parentElement?.contains(target))) return;
    const bounds = root.getBoundingClientRect();
    const r = special?.getBoundingClientRect();
    const x = (e.detail === 0 && r ? r.left + r.width / 2 : e.clientX) - bounds.left;
    const y = (e.detail === 0 && r ? r.top + r.height / 2 : e.clientY) - bounds.top;
    if (!allowed(x, y) || performance.now() - lastBlast < 650) return;
    lastBlast = performance.now();
    triggerEmpBlast(x, y);
  }
  // Bridge the scroll character into this fictional canvas battle only.
  function runnerShot(event) {
    const detail = event.detail;
    if (!detail || detail.arena !== scope || scope?.id !== 'about' || !visible || reduced) return;
    const b = root.getBoundingClientRect();
    const vw = window.innerWidth || W, vh = window.innerHeight || H;
    const candidates = units.filter(u => u.side === 'robo' && u.alive && allowed(u.x,u.y) &&
      b.left + u.x > 24 && b.left + u.x < vw - 24 && b.top + u.y > 24 && b.top + u.y < vh - 24);
    if (!candidates.length) return;
    const chosen = candidates.find(u => u.slotIndex === detail.slot) ||
      candidates.reduce((a,u) => Math.hypot(b.left + u.x - detail.x,b.top + u.y - detail.y) <
        Math.hypot(b.left + a.x - detail.x,b.top + a.y - detail.y) ? u : a);
    if (detail.fire) {
      const now = performance.now();
      if (now - lastRunnerShot < 1000) return;
      lastRunnerShot = now;
      chosen.hp -= 24;
      chosen.hitFlash = 1;
      chosen.shieldFlash = .7;
      spawnParticles(chosen.x,chosen.y,'#fbbf24',12,45,180,.16,.45,1.2,2.8);
      spawnShockwave(chosen.x,chosen.y,'#fbbf24',38,2,.35);
      if (chosen.hp <= 0) {
        chosen.alive = false;
        chosen.respawnTimer = rand(2,4);
        spawnParticles(chosen.x,chosen.y,'#00f2ff',24,55,260,.25,.7,1.4,3.6);
        spawnShockwave(chosen.x,chosen.y,'#00f2ff',56,2.6,.45);
      }
      report('impact',chosen.x,chosen.y,{radius:55});
    }
    detail.target = {x:b.left + chosen.x,y:b.top + chosen.y,slot:chosen.slotIndex};
  }
  function stop() { if (animId !== null) cancelAnimationFrame(animId); animId = null; }
  function refresh() {
    stop();
    if (!visible) return;
    lastTime = performance.now();
    if (reduced) draw(lastTime / 1000);
    else animId = requestAnimationFrame(loop);
  }
  const ro = new ResizeObserver(() => { resize(); refresh(); });
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
  resize();
  ro.observe(root);
  if (humanZone) ro.observe(humanZone);
  if (roboZone) ro.observe(roboZone);
  if (humanUpperZone) ro.observe(humanUpperZone);
  io.observe(root);
  window.addEventListener('pointermove', move, {passive:true});
  window.addEventListener('click', click);
  window.addEventListener('scroll', scrollView, {passive:true});
  window.addEventListener('portfolio-scroll-runner-shot', runnerShot);
  return () => { stop(); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('click', click); window.removeEventListener('scroll', scrollView); window.removeEventListener('portfolio-scroll-runner-shot', runnerShot); };
}
