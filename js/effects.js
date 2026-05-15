// === Canvas state ===
let effectCanvas, effectCtx, particles = [], animId = null, currentEffect = '';
let reducedMotion = false;
let _resizeTimer = null;

function getParticleScale() {
    const w = window.innerWidth;
    if (w <= 520) return 0.35;
    if (w <= 768) return 0.6;
    if (w <= 1024) return 0.8;
    return 1;
}

function checkReducedMotion() {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initEffectCanvas() {
    if (effectCanvas) return;
    effectCanvas = document.createElement('canvas');
    effectCanvas.id = 'weatherCanvas';
    document.body.appendChild(effectCanvas);
    effectCtx = effectCanvas.getContext('2d');
    resizeCanvas();

    // Throttled resize
    window.addEventListener('resize', () => {
        clearTimeout(_resizeTimer);
        _resizeTimer = setTimeout(resizeCanvas, 200);
    });

    // Pause/resume on visibility change
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (animId) { cancelAnimationFrame(animId); animId = null; }
        } else {
            if (!animId) animate();
        }
    });

    // Respect reduced motion preference
    checkReducedMotion();
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', checkReducedMotion);
}

function resizeCanvas() {
    if (!effectCanvas) return;
    effectCanvas.width = window.innerWidth;
    effectCanvas.height = window.innerHeight;
}

function getWeatherTheme(code, isDay) {
    if (code === 0 || code === 1) return isDay ? 'clear-day' : 'clear-night';
    if (code === 2) return isDay ? 'cloudy' : 'cloudy-night';
    if (code === 3) return 'cloudy';
    if (code >= 45 && code <= 48) return 'fog';
    if (code >= 51 && code <= 57) return 'rain-light';
    if (code >= 61 && code <= 64) return 'rain-light';
    if (code >= 65 && code <= 67) return 'rain-heavy';
    if (code >= 71 && code <= 77) return 'snow';
    if (code >= 80 && code <= 81) return 'rain-light';
    if (code === 82) return 'rain-heavy';
    if (code >= 85 && code <= 86) return 'snow';
    if (code >= 95) return 'thunderstorm';
    if (code <= 9) return isDay ? 'clear-day' : 'clear-night';
    if (code <= 19) return 'fog';
    if (code <= 29) return 'cloudy';
    if (code <= 39) return 'fog';
    if (code <= 49) return 'fog';
    if (code <= 59) return 'rain-light';
    if (code <= 69) return 'rain-light';
    if (code <= 79) return 'snow';
    if (code <= 89) return 'rain-light';
    return 'thunderstorm';
}

// === Scene state ===
const sceneState = {
    skyTop: { r: 79, g: 172, b: 254 }, skyMid: { r: 0, g: 242, b: 254 }, skyBottom: { r: 67, g: 233, b: 123 },
    skyAngle: 160,
    sunX: 0.82, sunY: 0.18, sunOpacity: 1.0,
    moonX: 0.78, moonY: 0.95, moonOpacity: 0,
    cloudCover: 0, cloudDarkness: 0,
    clouds: [], _cloudAssignVersion: -1,
    flashOpacity: 0,
    theme: 'clear-day'
};

const sceneTargets = {
    skyTop: { r: 79, g: 172, b: 254 }, skyMid: { r: 0, g: 242, b: 254 }, skyBottom: { r: 67, g: 233, b: 123 },
    skyAngle: 160,
    sunX: 0.82, sunY: 0.18, sunOpacity: 1.0,
    moonX: 0.78, moonY: 0.95, moonOpacity: 0,
    cloudCover: 0, cloudDarkness: 0,
    theme: 'clear-day'
};

const THEME_TARGETS = {
    'clear-day': {
        skyTop: { r: 79, g: 172, b: 254 }, skyMid: { r: 0, g: 242, b: 254 }, skyBottom: { r: 67, g: 233, b: 123 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.18, opacity: 1.0 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 0, cloudDarkness: 0,
        effect: 'sun', effectCount: 15, precipitationDelay: 0
    },
    'clear-night': {
        skyTop: { r: 12, g: 20, b: 69 }, skyMid: { r: 13, g: 27, b: 62 }, skyBottom: { r: 12, g: 20, b: 69 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.95, opacity: 0 },
        moon: { x: 0.78, y: 0.16, opacity: 1.0 },
        cloudCover: 0, cloudDarkness: 0,
        effect: 'stars', effectCount: 80, precipitationDelay: 0
    },
    'cloudy': {
        skyTop: { r: 142, g: 158, b: 171 }, skyMid: { r: 189, g: 195, b: 199 }, skyBottom: { r: 207, g: 217, b: 223 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.18, opacity: 0.3 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 0.85, cloudDarkness: 0,
        effect: 'mist', effectCount: 12, precipitationDelay: 0
    },
    'cloudy-night': {
        skyTop: { r: 44, g: 62, b: 80 }, skyMid: { r: 52, g: 73, b: 94 }, skyBottom: { r: 74, g: 96, b: 117 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.95, opacity: 0 },
        moon: { x: 0.78, y: 0.16, opacity: 0.3 },
        cloudCover: 0.85, cloudDarkness: 0.1,
        effect: 'mist', effectCount: 12, precipitationDelay: 0
    },
    'rain-light': {
        skyTop: { r: 55, g: 59, b: 68 }, skyMid: { r: 66, g: 134, b: 244 }, skyBottom: { r: 55, g: 59, b: 68 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.95, opacity: 0 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 0.9, cloudDarkness: 0.5,
        effect: 'rain', effectCount: 120, precipitationDelay: 800
    },
    'rain-heavy': {
        skyTop: { r: 26, g: 26, b: 46 }, skyMid: { r: 22, g: 33, b: 62 }, skyBottom: { r: 15, g: 52, b: 96 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.95, opacity: 0 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 1.0, cloudDarkness: 0.7,
        effect: 'rain', effectCount: 350, precipitationDelay: 600
    },
    'snow': {
        skyTop: { r: 142, g: 164, b: 184 }, skyMid: { r: 176, g: 191, b: 216 }, skyBottom: { r: 197, g: 208, b: 224 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.18, opacity: 0.2 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 0.85, cloudDarkness: 0,
        effect: 'snow', effectCount: 100, precipitationDelay: 800
    },
    'fog': {
        skyTop: { r: 158, g: 175, b: 184 }, skyMid: { r: 184, g: 198, b: 204 }, skyBottom: { r: 207, g: 216, b: 220 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.18, opacity: 0.1 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 0.6, cloudDarkness: 0,
        effect: 'fog', effectCount: 25, precipitationDelay: 0
    },
    'thunderstorm': {
        skyTop: { r: 15, g: 12, b: 41 }, skyMid: { r: 26, g: 26, b: 62 }, skyBottom: { r: 36, g: 36, b: 62 },
        skyAngle: 160,
        sun: { x: 0.82, y: 0.95, opacity: 0 },
        moon: { x: 0.78, y: 0.95, opacity: 0 },
        cloudCover: 1.0, cloudDarkness: 1.0,
        effect: 'rain', effectCount: 300, precipitationDelay: 400
    }
};

const CLOUD_SLOTS = [
    { x: 0.08, y: 0.10, s: 0.10 }, { x: 0.22, y: 0.07, s: 0.13 },
    { x: 0.38, y: 0.13, s: 0.09 }, { x: 0.52, y: 0.06, s: 0.14 },
    { x: 0.65, y: 0.11, s: 0.11 }, { x: 0.80, y: 0.08, s: 0.12 },
    { x: 0.93, y: 0.14, s: 0.08 }, { x: 0.12, y: 0.26, s: 0.09 },
    { x: 0.30, y: 0.31, s: 0.11 }, { x: 0.48, y: 0.23, s: 0.10 },
    { x: 0.62, y: 0.29, s: 0.09 }, { x: 0.78, y: 0.25, s: 0.12 },
];

// === Lerp helpers ===
function lerp(a, b, speed) { return a + (b - a) * speed; }
function lerpColor(cur, tgt, speed) {
    cur.r = lerp(cur.r, tgt.r, speed);
    cur.g = lerp(cur.g, tgt.g, speed);
    cur.b = lerp(cur.b, tgt.b, speed);
}
function clampByte(v) { return Math.max(0, Math.min(255, Math.round(v))); }

// === Scene lerp ===
function spd(base) { return reducedMotion ? 1 : base; }

function lerpSceneState() {
    lerpColor(sceneState.skyTop,    sceneTargets.skyTop,    spd(0.03));
    lerpColor(sceneState.skyMid,    sceneTargets.skyMid,    spd(0.03));
    lerpColor(sceneState.skyBottom, sceneTargets.skyBottom, spd(0.03));
    sceneState.skyAngle     = lerp(sceneState.skyAngle,      sceneTargets.skyAngle,     spd(0.03));
    sceneState.sunX         = lerp(sceneState.sunX,          sceneTargets.sunX,         spd(0.015));
    sceneState.sunY         = lerp(sceneState.sunY,          sceneTargets.sunY,         spd(0.015));
    sceneState.sunOpacity   = lerp(sceneState.sunOpacity,    sceneTargets.sunOpacity,   spd(0.03));
    sceneState.moonX        = lerp(sceneState.moonX,         sceneTargets.moonX,        spd(0.015));
    sceneState.moonY        = lerp(sceneState.moonY,         sceneTargets.moonY,        spd(0.015));
    sceneState.moonOpacity  = lerp(sceneState.moonOpacity,   sceneTargets.moonOpacity,  spd(0.03));
    sceneState.cloudCover   = lerp(sceneState.cloudCover,    sceneTargets.cloudCover,   spd(0.04));
    sceneState.cloudDarkness = lerp(sceneState.cloudDarkness, sceneTargets.cloudDarkness, spd(0.02));
    sceneState.theme        = sceneTargets.theme;
    if (sceneState.flashOpacity > 0.0005) {
        sceneState.flashOpacity *= 0.82;
    } else {
        sceneState.flashOpacity = 0;
    }
}

// === Cloud management ===
function spawnCloud(fromEdge) {
    const side = fromEdge || (Math.random() < 0.5 ? 'left' : 'right');
    return {
        x: side === 'left' ? -0.25 : 1.25,
        y: 0.05 + Math.random() * 0.35,
        targetX: -1, targetY: -1,
        size: 0.06 + Math.random() * 0.10,
        opacity: 0,
        targetOpacity: 0.55 + Math.random() * 0.35
    };
}

function manageClouds() {
    const targetCount = Math.round(sceneTargets.cloudCover * CLOUD_SLOTS.length);
    const clouds = sceneState.clouds;

    if (sceneState._cloudAssignVersion !== sceneTargets.cloudCover) {
        sceneState._cloudAssignVersion = sceneTargets.cloudCover;
        const keepCount = Math.min(targetCount, clouds.length);
        const shuffledSlots = [...CLOUD_SLOTS].sort(() => Math.random() - 0.5);

        for (let i = 0; i < keepCount; i++) {
            clouds[i].targetX = shuffledSlots[i].x;
            clouds[i].targetY = shuffledSlots[i].y;
            clouds[i].targetSize = shuffledSlots[i].s * (0.85 + Math.random() * 0.3);
            clouds[i].targetOpacity = 0.55 + Math.random() * 0.35;
        }
        for (let i = keepCount; i < clouds.length; i++) {
            clouds[i].targetX = clouds[i].x < 0.5 ? -0.5 : 1.5;
            clouds[i].targetY = clouds[i].y + 0.1;
            clouds[i].targetOpacity = 0;
        }
        while (clouds.length < targetCount) {
            const c = spawnCloud(Math.random() < 0.5 ? 'left' : 'right');
            const slot = shuffledSlots[clouds.length % shuffledSlots.length];
            c.targetX = slot.x;
            c.targetY = slot.y;
            c.targetSize = slot.s * (0.85 + Math.random() * 0.3);
            c.targetOpacity = 0.55 + Math.random() * 0.35;
            clouds.push(c);
        }
    }

    for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        c.x = lerp(c.x, c.targetX, spd(0.04));
        c.y = lerp(c.y, c.targetY, spd(0.04));
        c.opacity = lerp(c.opacity, c.targetOpacity, spd(0.05));
        if (c.targetSize !== undefined) {
            c.size = c.size || c.targetSize;
            c.size = lerp(c.size, c.targetSize, spd(0.03));
        }
        if (c.opacity < 0.005 && c.targetOpacity < 0.005) {
            clouds.splice(i, 1);
        }
    }
}

// === Drawing functions ===
function drawSun(ctx, cx, cy, r) {
    const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 3);
    glow.addColorStop(0, 'rgba(255,240,180,0.7)');
    glow.addColorStop(0.3, 'rgba(255,220,120,0.3)');
    glow.addColorStop(0.6, 'rgba(255,180,60,0.05)');
    glow.addColorStop(1, 'rgba(255,150,30,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, r * 3, 0, Math.PI * 2); ctx.fill();

    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + (Date.now() / 30000) % (Math.PI * 2);
        const inner = r * 1.1;
        const outer = r * 2.0 + (i % 3) * r * 0.6;
        ctx.strokeStyle = 'rgba(255,240,180,0.25)';
        ctx.lineWidth = r * 0.15;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.stroke();
    }

    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    core.addColorStop(0, 'rgba(255,255,240,1)');
    core.addColorStop(0.4, 'rgba(255,245,180,0.9)');
    core.addColorStop(0.8, 'rgba(255,210,100,0.5)');
    core.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
}

function drawMoon(ctx, cx, cy, r) {
    const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 3);
    glow.addColorStop(0, 'rgba(220,230,255,0.5)');
    glow.addColorStop(0.3, 'rgba(200,210,240,0.2)');
    glow.addColorStop(0.6, 'rgba(180,190,220,0.05)');
    glow.addColorStop(1, 'rgba(150,160,200,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, r * 3, 0, Math.PI * 2); ctx.fill();

    const body = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
    body.addColorStop(0, 'rgba(250,252,255,1)');
    body.addColorStop(0.6, 'rgba(235,240,250,0.9)');
    body.addColorStop(1, 'rgba(200,210,230,0)');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

    const craters = [
        { dx: r * 0.25, dy: -r * 0.15, s: r * 0.18 },
        { dx: -r * 0.15, dy: r * 0.3, s: r * 0.22 },
        { dx: r * 0.05, dy: -r * 0.45, s: r * 0.12 },
        { dx: -r * 0.35, dy: -r * 0.1, s: r * 0.14 },
        { dx: r * 0.4, dy: r * 0.25, s: r * 0.1 },
    ];
    craters.forEach(c => {
        ctx.fillStyle = 'rgba(190,200,215,0.35)';
        ctx.beginPath(); ctx.arc(cx + c.dx, cy + c.dy, c.s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(210,218,228,0.25)';
        ctx.beginPath(); ctx.arc(cx + c.dx - c.s * 0.15, cy + c.dy - c.s * 0.15, c.s * 0.55, 0, Math.PI * 2); ctx.fill();
    });
}

function drawCloud(ctx, cx, cy, size, opacity, darkness) {
    const r = Math.round(255 - darkness * 195);
    const g = Math.round(255 - darkness * 200);
    const b = Math.round(255 - darkness * 190);
    ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + opacity + ')';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2);
    ctx.arc(cx - size * 0.4, cy + size * 0.08, size * 0.38, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.4, cy + size * 0.06, size * 0.42, 0, Math.PI * 2);
    ctx.arc(cx - size * 0.15, cy - size * 0.2, size * 0.35, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.2, cy - size * 0.18, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
}

function drawSkyGradient(ctx, w, h) {
    const angleRad = (sceneState.skyAngle - 90) * Math.PI / 180;
    const diag = Math.sqrt(w * w + h * h);
    const cx = w / 2, cy = h / 2;
    const x0 = cx - Math.cos(angleRad) * diag / 2;
    const y0 = cy - Math.sin(angleRad) * diag / 2;
    const x1 = cx + Math.cos(angleRad) * diag / 2;
    const y1 = cy + Math.sin(angleRad) * diag / 2;

    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    const t = sceneState.skyTop, m = sceneState.skyMid, b = sceneState.skyBottom;

    let rPulse = 0, gPulse = 0, bPulse = 0, pulse = 0;
    if (sceneState.theme === 'thunderstorm') {
        pulse = Math.sin(Date.now() * 0.003) * 0.5 + 0.5;
        rPulse = Math.round(pulse * 18);
        gPulse = Math.round(pulse * 15);
        bPulse = Math.round(pulse * 22);
    }

    grad.addColorStop(0, 'rgb(' + clampByte(t.r + rPulse) + ',' + clampByte(t.g + gPulse) + ',' + clampByte(t.b + bPulse) + ')');
    grad.addColorStop(0.5, 'rgb(' + clampByte(m.r + rPulse) + ',' + clampByte(m.g + gPulse) + ',' + clampByte(m.b + bPulse) + ')');
    grad.addColorStop(1, 'rgb(' + clampByte(b.r + rPulse) + ',' + clampByte(b.g + gPulse) + ',' + clampByte(b.b + bPulse) + ')');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (sceneState.theme === 'thunderstorm' && pulse > 0.85) {
        ctx.fillStyle = 'rgba(255,255,255,' + (pulse - 0.85) * 0.13 + ')';
        ctx.fillRect(0, 0, w, h);
    }
}

function drawCelestialAndClouds(ctx, w, h) {
    const minDim = Math.min(w, h);

    if (sceneState.sunOpacity > 0.005) {
        ctx.globalAlpha = sceneState.sunOpacity;
        drawSun(ctx, sceneState.sunX * w, sceneState.sunY * h, minDim * 0.09);
        ctx.globalAlpha = 1;
    }
    if (sceneState.moonOpacity > 0.005) {
        ctx.globalAlpha = sceneState.moonOpacity;
        drawMoon(ctx, sceneState.moonX * w, sceneState.moonY * h, minDim * 0.07);
        ctx.globalAlpha = 1;
    }
    for (const c of sceneState.clouds) {
        if (c.opacity > 0.005) {
            drawCloud(ctx, c.x * w, c.y * h, c.size * minDim, c.opacity, sceneState.cloudDarkness);
        }
    }
}

// === Particles ===
function createParticle(type) {
    const w = effectCanvas.width;
    const h = effectCanvas.height;
    switch (type) {
        case 'rain':
            return { type: 'rain', x: Math.random() * w * 1.2 - w * 0.1, y: Math.random() * -h, speed: 10 + Math.random() * 14, length: 12 + Math.random() * 22, opacity: 0.3 + Math.random() * 0.35 };
        case 'snow':
            return { type: 'snow', x: Math.random() * w, y: Math.random() * -h, radius: 1.5 + Math.random() * 4, speed: 0.4 + Math.random() * 1.2, sway: Math.random() * Math.PI * 2, swaySpeed: 0.005 + Math.random() * 0.015, swayAmount: 0.3 + Math.random() * 1.2, opacity: 0.5 + Math.random() * 0.5 };
        case 'stars':
            return { type: 'stars', x: Math.random() * w, y: Math.random() * h * 0.7, radius: 0.5 + Math.random() * 2, twinkleSpeed: 0.01 + Math.random() * 0.04, twinkleOffset: Math.random() * Math.PI * 2, baseOpacity: 0.4 + Math.random() * 0.6 };
        case 'fog':
            return { type: 'fog', x: Math.random() * w * 1.4 - w * 0.2, y: Math.random() * h, radius: 30 + Math.random() * 70, speed: 0.15 + Math.random() * 0.5, opacity: 0.06 + Math.random() * 0.08 };
        case 'mist':
            return { type: 'mist', x: Math.random() * w * 1.6 - w * 0.3, y: Math.random() * h, radius: 50 + Math.random() * 120, speed: 0.1 + Math.random() * 0.3, opacity: 0.03 + Math.random() * 0.05 };
        case 'sun':
            return { type: 'sun', x: Math.random() * w, y: h + 20, radius: 1 + Math.random() * 2.5, speed: 0.3 + Math.random() * 0.7, sway: Math.random() * Math.PI * 2, swaySpeed: 0.008 + Math.random() * 0.02, opacity: 0.15 + Math.random() * 0.3 };
        default:
            return null;
    }
}

function startParticles(type, count) {
    for (let i = 0; i < count; i++) {
        const p = createParticle(type);
        if (p) particles.push(p);
    }
    if (!animId) animate();
}

function getTargetCount(type) {
    const map = { rain: 120, snow: 100, stars: 80, fog: 25, mist: 12, sun: 15 };
    const base = map[type] || 50;
    return Math.round(base * (reducedMotion ? 0.08 : getParticleScale()));
}

// === Animation loop ===
function animate() {
    animId = requestAnimationFrame(animate);
    if (!effectCtx) return;
    const w = effectCanvas.width;
    const h = effectCanvas.height;

    lerpSceneState();
    manageClouds();
    drawSkyGradient(effectCtx, w, h);
    drawCelestialAndClouds(effectCtx, w, h);

    let aliveCount = 0;
    const firstLive = particles.find(p => !p.dying);
    const activeType = firstLive ? firstLive.type : '';

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.dying) {
            p.opacity -= 0.025;
            if (p.opacity <= 0) { p.dead = true; continue; }
        }
        switch (p.type) {
            case 'rain':
                p.y += p.speed;
                effectCtx.strokeStyle = 'rgba(174,194,224,' + p.opacity + ')';
                effectCtx.lineWidth = 1;
                effectCtx.beginPath();
                effectCtx.moveTo(p.x, p.y);
                effectCtx.lineTo(p.x + 1.5, p.y + p.length);
                effectCtx.stroke();
                if (p.y > h + p.length) {
                    if (p.dying) { p.dead = true; continue; }
                    p.y = -p.length; p.x = Math.random() * w * 1.2 - w * 0.1;
                }
                break;
            case 'snow':
                p.sway += p.swaySpeed;
                p.y += p.speed;
                p.x += Math.sin(p.sway) * p.swayAmount;
                effectCtx.fillStyle = 'rgba(255,255,255,' + p.opacity + ')';
                effectCtx.beginPath();
                effectCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                effectCtx.fill();
                if (p.y > h + p.radius) {
                    if (p.dying) { p.dead = true; continue; }
                    p.y = -p.radius; p.x = Math.random() * w; p.sway = Math.random() * Math.PI * 2;
                }
                if (p.x > w + p.radius) { if (p.dying) { p.dead = true; continue; } p.x = -p.radius; }
                if (p.x < -p.radius) { if (p.dying) { p.dead = true; continue; } p.x = w + p.radius; }
                break;
            case 'stars':
                p.twinkleOffset += p.twinkleSpeed;
                const alpha = p.baseOpacity * (0.5 + 0.5 * Math.sin(p.twinkleOffset)) * (p.dying ? p.opacity / p.baseOpacity : 1);
                effectCtx.fillStyle = 'rgba(255,255,255,' + alpha + ')';
                effectCtx.beginPath();
                effectCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                effectCtx.fill();
                break;
            case 'fog':
            case 'mist':
                p.x += p.speed;
                const gradient = effectCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
                gradient.addColorStop(0, 'rgba(255,255,255,' + p.opacity + ')');
                gradient.addColorStop(1, 'rgba(255,255,255,0)');
                effectCtx.fillStyle = gradient;
                effectCtx.beginPath();
                effectCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                effectCtx.fill();
                if (p.x > w + p.radius) {
                    if (p.dying) { p.dead = true; continue; }
                    p.x = -p.radius; p.y = Math.random() * h;
                }
                break;
            case 'sun':
                p.sway += p.swaySpeed;
                p.y -= p.speed;
                p.x += Math.sin(p.sway) * 0.4;
                effectCtx.fillStyle = 'rgba(255,240,200,' + p.opacity + ')';
                effectCtx.beginPath();
                effectCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                effectCtx.fill();
                if (p.y < -p.radius) {
                    if (p.dying) { p.dead = true; continue; }
                    p.y = h + 20; p.x = Math.random() * w;
                }
                break;
        }
        if (!p.dead) aliveCount++;
    }

    particles = particles.filter(p => !p.dead);

    if (aliveCount > 0 && activeType && !particles.every(p => p.dying)) {
        const target = getTargetCount(activeType);
        const live = particles.filter(p => !p.dying).length;
        for (let i = live; i < target; i++) {
            const p = createParticle(activeType);
            if (p) particles.push(p);
        }
    }

    if (sceneState.flashOpacity > 0.0005) {
        effectCtx.fillStyle = 'rgba(255,255,255,' + sceneState.flashOpacity + ')';
        effectCtx.fillRect(0, 0, w, h);
    }
}

// === Lightning ===
function scheduleLightning() {
    if (currentEffect !== 'thunderstorm') return;
    const delay = 2000 + Math.random() * 8000;
    setTimeout(() => {
        if (currentEffect !== 'thunderstorm') return;
        triggerLightning();
        scheduleLightning();
    }, delay);
}

function triggerLightning() {
    sceneState.flashOpacity = 0.35;
    setTimeout(() => { sceneState.flashOpacity = Math.max(sceneState.flashOpacity, 0.15); }, 80);
    setTimeout(() => { sceneState.flashOpacity = Math.max(sceneState.flashOpacity, 0.25); }, 140);
    setTimeout(() => { sceneState.flashOpacity = Math.max(sceneState.flashOpacity, 0.08); }, 200);
}

// === Theme orchestration ===
let _precipTimer = null;

function setWeatherTargets(theme) {
    const t = THEME_TARGETS[theme];
    if (!t) return;

    sceneTargets.skyTop    = { r: t.skyTop.r, g: t.skyTop.g, b: t.skyTop.b };
    sceneTargets.skyMid    = { r: t.skyMid.r, g: t.skyMid.g, b: t.skyMid.b };
    sceneTargets.skyBottom = { r: t.skyBottom.r, g: t.skyBottom.g, b: t.skyBottom.b };
    sceneTargets.skyAngle  = t.skyAngle;
    sceneTargets.sunX = t.sun.x; sceneTargets.sunY = t.sun.y; sceneTargets.sunOpacity = t.sun.opacity;
    sceneTargets.moonX = t.moon.x; sceneTargets.moonY = t.moon.y; sceneTargets.moonOpacity = t.moon.opacity;
    sceneTargets.cloudCover = t.cloudCover; sceneTargets.cloudDarkness = t.cloudDarkness;
    sceneTargets.theme = theme;

    particles.forEach(p => { p.dying = true; });
    currentEffect = '';

    if (_precipTimer) { clearTimeout(_precipTimer); _precipTimer = null; }
    if (theme !== 'thunderstorm') { sceneState.flashOpacity = 0; }

    const scale = reducedMotion ? 0.08 : getParticleScale();
    const count = Math.round(t.effectCount * scale);

    const startFn = () => {
        currentEffect = theme;
        if (count > 0) { startParticles(t.effect, count); }
        if (theme === 'thunderstorm') { scheduleLightning(); }
    };

    if (t.precipitationDelay > 0) {
        _precipTimer = setTimeout(startFn, t.precipitationDelay);
    } else {
        startFn();
    }

    if (!animId) animate();
}

export function applyWeatherTheme(code, isDay) {
    initEffectCanvas();
    const theme = getWeatherTheme(code, isDay);
    setWeatherTargets(theme);
}

export function stopWeatherEffects() {
    if (particles.length > 0) { particles.forEach(p => { p.dying = true; }); }
    if (_precipTimer) { clearTimeout(_precipTimer); _precipTimer = null; }
    currentEffect = '';
    sceneState.flashOpacity = 0;
}

export function initWeatherScene(theme) {
    initEffectCanvas();
    const t = THEME_TARGETS[theme];
    if (!t) return;

    sceneTargets.skyTop = { r: t.skyTop.r, g: t.skyTop.g, b: t.skyTop.b };
    sceneTargets.skyMid = { r: t.skyMid.r, g: t.skyMid.g, b: t.skyMid.b };
    sceneTargets.skyBottom = { r: t.skyBottom.r, g: t.skyBottom.g, b: t.skyBottom.b };
    sceneTargets.skyAngle = t.skyAngle;
    sceneTargets.sunX = t.sun.x; sceneTargets.sunY = t.sun.y; sceneTargets.sunOpacity = t.sun.opacity;
    sceneTargets.moonX = t.moon.x; sceneTargets.moonY = t.moon.y; sceneTargets.moonOpacity = t.moon.opacity;
    sceneTargets.cloudCover = t.cloudCover; sceneTargets.cloudDarkness = t.cloudDarkness;
    sceneTargets.theme = theme;

    // Snap current to targets on init
    Object.assign(sceneState.skyTop, sceneTargets.skyTop);
    Object.assign(sceneState.skyMid, sceneTargets.skyMid);
    Object.assign(sceneState.skyBottom, sceneTargets.skyBottom);
    sceneState.skyAngle = sceneTargets.skyAngle;
    sceneState.sunX = sceneTargets.sunX; sceneState.sunY = sceneTargets.sunY; sceneState.sunOpacity = sceneTargets.sunOpacity;
    sceneState.moonX = sceneTargets.moonX; sceneState.moonY = sceneTargets.moonY; sceneState.moonOpacity = sceneTargets.moonOpacity;
    sceneState.cloudCover = sceneTargets.cloudCover; sceneState.cloudDarkness = sceneTargets.cloudDarkness;
    sceneState.theme = theme;
    sceneState.clouds = [];
    sceneState._cloudAssignVersion = -1;

    currentEffect = theme;
    const scale = reducedMotion ? 0.08 : getParticleScale();
    const count = Math.round(t.effectCount * scale);
    if (count > 0) startParticles(t.effect, count);
    if (!animId) animate();
}
