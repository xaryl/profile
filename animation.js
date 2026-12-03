(function () {
    const container = document.getElementById('container');
    if (!container) return;

    let isTabHidden = document.hidden;

    const TARGET_CELLS = 135000;
    const lowCoreDevice = (navigator.hardwareConcurrency || 8) <= 4;
    const AGENT_COUNT = lowCoreDevice ? 10500 : 14500;

    const ax = new Float32Array(AGENT_COUNT);
    const ay = new Float32Array(AGENT_COUNT);
    const aa = new Float32Array(AGENT_COUNT);

    let simW = 480;
    let simH = 290;
    let trail = new Float32Array(1);
    let trailNext = new Float32Array(1);
    let halo = new Float32Array(1);
    let haloNext = new Float32Array(1);
    let kpiMask = new Float32Array(1);
    let trailBytes = new Uint8Array(2);
    let simElapsedSec = 0;

    const SENSOR_ANGLE = 0.45;
    const TURN_SPEED = 0.34;
    const SENSOR_DIST = 4.5;
    const MOVE_SPEED = 0.56;
    const DEPOSIT = 0.22;
    const DECAY_TRAIL = 0.976;
    const DECAY_HALO = 0.985;
    const STEP_MS = 1000 / 32;

    const KPI_POLYS = [[0.468,0.4444,0.532,0.3333,0.468,0.3333],[0.468,0.4444,0.532,0.4444,0.532,0.3333],[0.56,0.6111,0.56,0.45,0.532,0.4444],[0.468,0.4444,0.468,0.5556,0.532,0.4444],[0.532,0.3333,0.468,0.2222,0.468,0.3333],[0.532,0.3333,0.532,0.2222,0.468,0.2222],[0.532,0.2222,0.468,0.1111,0.468,0.2222],[0.532,0.6667,0.56,0.6111,0.532,0.4444],[0.56,0.6111,0.6,0.45,0.56,0.45],[0.468,0.5556,0.532,0.6667,0.532,0.4444],[0.48,0.0333,0.468,0.1111,0.52,0.0333],[0.468,0.5556,0.468,0.6667,0.532,0.6667],[0.6,0.6111,0.62,0.4444,0.6,0.45],[0.52,0.0333,0.468,0.1111,0.532,0.2222],[0.56,0.6111,0.6,0.6111,0.6,0.45],[0.52,0.0333,0.532,0.2222,0.56,0.1944],[0.56,0.0333,0.52,0.0333,0.56,0.1944],[0.674,0.5556,0.64,0.4111,0.62,0.4444],[0.6,0.1944,0.56,0.0333,0.56,0.1944],[0.468,0.6667,0.468,0.7778,0.532,0.6667],[0.468,0.7778,0.532,0.7778,0.532,0.6667],[0.6,0.1944,0.6,0.0333,0.56,0.0333],[0.6,0.6111,0.64,0.6056,0.62,0.4444],[0.64,0.4111,0.704,0.4444,0.652,0.3333],[0.64,0.0389,0.6,0.0333,0.6,0.1944],[0.64,0.0389,0.6,0.1944,0.636,0.2222],[0.404,0.1111,0.4,0.0333,0.4,0.1222],[0.4,0.1222,0.36,0.0333,0.37,0.2222],[0.37,0.2222,0.32,0.1333,0.36,0.2611],[0.294,0.2222,0.338,0.3333,0.36,0.2611],[0.32,0.7778,0.394,0.7778,0.372,0.6667],[0.32,0.7778,0.372,0.6667,0.36,0.6111],[0.348,0.5556,0.298,0.6667,0.36,0.6111],[0.468,0.7778,0.468,0.8889,0.532,0.7778],[0.28,0.2722,0.32,0.3944,0.338,0.3333],[0.28,0.5833,0.298,0.6667,0.348,0.5556],[0.468,0.8889,0.532,0.8889,0.532,0.7778],[0.64,0.6056,0.674,0.5556,0.62,0.4444],[0.68,0.0944,0.636,0.2222,0.64,0.2333],[0.68,0.0944,0.64,0.0389,0.636,0.2222],[0.68,0.0944,0.64,0.2333,0.686,0.1111],[0.674,0.5556,0.68,0.5444,0.64,0.4111],[0.4,0.0333,0.36,0.0333,0.4,0.1222],[0.4,0.9667,0.418,0.8889,0.4,0.8],[0.36,0.0333,0.328,0.1111,0.37,0.2222],[0.328,0.1111,0.32,0.1333,0.37,0.2222],[0.68,0.5444,0.704,0.4444,0.64,0.4111],[0.686,0.1111,0.64,0.2333,0.708,0.2222],[0.468,0.8889,0.48,0.9667,0.532,0.8889],[0.48,0.9667,0.52,0.9667,0.532,0.8889],[0.708,0.2222,0.64,0.2333,0.652,0.3333],[0.32,0.1333,0.294,0.2222,0.36,0.2611],[0.32,0.3944,0.262,0.3333,0.32,0.4278],[0.704,0.4444,0.714,0.3333,0.652,0.3333],[0.714,0.3333,0.708,0.2222,0.652,0.3333],[0.294,0.2222,0.28,0.2722,0.338,0.3333],[0.28,0.5833,0.348,0.5556,0.324,0.4444],[0.394,0.7778,0.344,0.8889,0.4,0.8],[0.28,0.5833,0.324,0.4444,0.32,0.4278],[0.298,0.6667,0.32,0.7778,0.36,0.6111],[0.344,0.8889,0.4,0.9667,0.4,0.8],[0.24,0.4056,0.28,0.5833,0.32,0.4278],[0.32,0.7778,0.344,0.8889,0.394,0.7778],[0.28,0.2722,0.262,0.3333,0.32,0.3944],[0.344,0.8889,0.36,0.9667,0.4,0.9667],[0.262,0.3333,0.24,0.4056,0.32,0.4278],[0.236,0.6667,0.24,0.6556,0.16,0.5556],[0.24,0.4056,0.24,0.6556,0.28,0.5833],[0.16,0.5556,0.24,0.6556,0.24,0.4056],[0.16,0.6667,0.226,0.7778,0.236,0.6667],[0.16,0.3333,0.16,0.4444,0.226,0.3333],[0.226,0.3333,0.16,0.4444,0.24,0.4056],[0.226,0.1111,0.16,0.2222,0.226,0.2222],[0.826,0.2222,0.762,0.1111,0.762,0.2222],[0.826,0.1111,0.8,0.0333,0.762,0.1111],[0.826,0.3333,0.762,0.2222,0.762,0.3333],[0.826,0.4444,0.762,0.3333,0.762,0.4444],[0.826,0.4444,0.762,0.4444,0.762,0.5556],[0.826,0.4444,0.762,0.5556,0.826,0.5556],[0.762,0.5556,0.762,0.6667,0.826,0.5556],[0.826,0.5556,0.762,0.6667,0.826,0.6667],[0.826,0.4444,0.826,0.3333,0.762,0.3333],[0.2,0.9667,0.226,0.8889,0.16,0.8889],[0.826,0.3333,0.826,0.2222,0.762,0.2222],[0.826,0.6667,0.762,0.6667,0.762,0.7778],[0.16,0.3333,0.226,0.3333,0.226,0.2222],[0.16,0.2222,0.16,0.3333,0.226,0.2222],[0.826,0.7778,0.826,0.6667,0.762,0.7778],[0.826,0.2222,0.826,0.1111,0.762,0.1111],[0.16,0.1111,0.16,0.2222,0.226,0.1111],[0.16,0.4444,0.16,0.5556,0.24,0.4056],[0.2,0.0333,0.16,0.1111,0.226,0.1111],[0.16,0.5556,0.16,0.6667,0.236,0.6667],[0.762,0.8889,0.826,0.7778,0.762,0.7778],[0.2,0.0333,0.16,0.0333,0.16,0.1111],[0.16,0.7778,0.226,0.8889,0.226,0.7778],[0.762,0.8889,0.826,0.8889,0.826,0.7778],[0.16,0.6667,0.16,0.7778,0.226,0.7778],[0.8,0.9667,0.826,0.8889,0.762,0.8889],[0.16,0.7778,0.16,0.8889,0.226,0.8889],[0.16,0.8889,0.16,0.9611,0.2,0.9667]];

    const pointer = { x: 0.5, y: 0.5, active: false, lastMove: 0 };
    let scrollTarget = 0;
    let scrollMix = 0;

    function updateScrollTarget() {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    }
    updateScrollTarget();
    window.addEventListener('scroll', updateScrollTarget, { passive: true });

    function computeSimDimensions() {
        const vw = Math.max(window.innerWidth, 320);
        const vh = Math.max(window.innerHeight, 320);
        const aspect = vw / vh;
        simH = Math.max(220, Math.min(430, Math.round(Math.sqrt(TARGET_CELLS / aspect))));
        simW = Math.max(240, Math.min(720, Math.round(simH * aspect)));
    }

    function preseedFromKpiEmblem() {
        const offCanvas = document.createElement('canvas');
        offCanvas.width = simW;
        offCanvas.height = simH;
        const ctx = offCanvas.getContext('2d');
        if (!ctx) return false;

        const vw = Math.max(window.innerWidth, 1);
        const vh = Math.max(window.innerHeight, 1);
        const emblemEl = document.querySelector('.emblem-canvas');

        let boxX = simW * 0.22;
        let boxY = simH * 0.28;
        let boxW = simW * 0.56;
        let boxH = simH * 0.36;

        if (emblemEl) {
            const rect = emblemEl.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < vh) {
                boxX = (rect.left / vw) * simW;
                boxY = (rect.top / vh) * simH;
                boxW = (rect.width / vw) * simW;
                boxH = (rect.height / vh) * simH;
            }
        }

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, simW, simH);
        ctx.fillStyle = '#fff';

        for (let i = 0; i < KPI_POLYS.length; i++) {
            const p = KPI_POLYS[i];
            ctx.beginPath();
            ctx.moveTo(boxX + p[0] * boxW, boxY + p[1] * boxH);
            ctx.lineTo(boxX + p[2] * boxW, boxY + p[3] * boxH);
            ctx.lineTo(boxX + p[4] * boxW, boxY + p[5] * boxH);
            ctx.closePath();
            ctx.fill();
        }

        const imgData = ctx.getImageData(0, 0, simW, simH).data;
        const seedPoints = [];

        for (let y = 1; y < simH - 1; y++) {
            const row = y * simW;
            for (let x = 1; x < simW - 1; x++) {
                const idx = row + x;
                const intensity = imgData[idx * 4] / 255;
                if (intensity > 0.15) {
                    kpiMask[idx] = intensity;
                    trail[idx] = Math.min(0.9, intensity * (0.72 + Math.random() * 0.2));
                    halo[idx] = Math.min(0.6, intensity * 0.45);
                    seedPoints.push({ x, y });
                }
            }
        }

        if (seedPoints.length === 0) return false;

        diffuseGaussian(trail, trailNext, 0.985);
        let tmp = trail; trail = trailNext; trailNext = tmp;
        diffuseGaussian(halo, haloNext, 0.988);
        tmp = halo; halo = haloNext; haloNext = tmp;

        for (let i = 0; i < AGENT_COUNT; i++) {
            const pt = seedPoints[(Math.random() * seedPoints.length) | 0];
            ax[i] = pt.x + (Math.random() - 0.5) * 1.2;
            ay[i] = pt.y + (Math.random() - 0.5) * 1.2;
            aa[i] = Math.random() * Math.PI * 2;
        }
        return true;
    }

    function initSimulationBuffers() {
        computeSimDimensions();
        const size = simW * simH;
        trail = new Float32Array(size);
        trailNext = new Float32Array(size);
        halo = new Float32Array(size);
        haloNext = new Float32Array(size);
        kpiMask = new Float32Array(size);
        trailBytes = new Uint8Array(size * 2);
        simElapsedSec = 0;

        if (!preseedFromKpiEmblem()) {
            const cx = simW * 0.5;
            const cy = simH * 0.42;
            for (let i = 0; i < AGENT_COUNT; i++) {
                const ang = Math.random() * Math.PI * 2;
                const r = Math.random() * 14;
                ax[i] = cx + Math.cos(ang) * r;
                ay[i] = cy + Math.sin(ang) * r;
                aa[i] = ang;
            }
        }
    }

    function depositSpore(normX, normY, strength, radiusPx) {
        const ix0 = Math.floor(normX * simW);
        const iy0 = Math.floor(normY * simH);
        const r2 = radiusPx * radiusPx;
        for (let dy = -radiusPx; dy <= radiusPx; dy++) {
            const py = iy0 + dy;
            if (py < 1 || py >= simH - 1) continue;
            for (let dx = -radiusPx; dx <= radiusPx; dx++) {
                const px = ix0 + dx;
                if (px < 1 || px >= simW - 1) continue;
                const d2 = dx * dx + dy * dy;
                if (d2 <= r2) {
                    const idx = py * simW + px;
                    const falloff = 1 - Math.sqrt(d2) / radiusPx;
                    trail[idx] = Math.min(1.0, trail[idx] + strength * falloff * (1.0 - trail[idx]));
                }
            }
        }
    }

    function dropSporeBurst(normX, normY) {
        const gx = normX * simW;
        const gy = normY * simH;
        const radius = Math.min(simW, simH) * 0.055;
        const rInt = Math.max(3, Math.ceil(radius * 0.5));
        depositSpore(normX, normY, 0.5, rInt);

        const sliceLen = Math.min(900, AGENT_COUNT);
        const sliceStart = Math.floor(Math.random() * (AGENT_COUNT - sliceLen));
        for (let i = sliceStart; i < sliceStart + sliceLen; i++) {
            const ang = Math.random() * Math.PI * 2;
            const r = Math.random() * radius * 0.4;
            ax[i] = Math.max(1, Math.min(simW - 2, gx + Math.cos(ang) * r));
            ay[i] = Math.max(1, Math.min(simH - 2, gy + Math.sin(ang) * r));
            aa[i] = ang;
        }
    }

    function sampleBilinear(x, y) {
        const wx = x < 0 ? 0 : x >= simW - 1 ? simW - 1.001 : x;
        const wy = y < 0 ? 0 : y >= simH - 1 ? simH - 1.001 : y;

        const x0 = wx | 0;
        const y0 = wy | 0;
        const fx = wx - x0;
        const fy = wy - y0;
        const x1 = x0 + 1;
        const y1 = y0 + 1;

        const row0 = y0 * simW;
        const row1 = y1 * simW;
        const v00 = trail[row0 + x0];
        const v10 = trail[row0 + x1];
        const v01 = trail[row1 + x0];
        const v11 = trail[row1 + x1];

        const top = v00 + (v10 - v00) * fx;
        const bot = v01 + (v11 - v01) * fx;
        return top + (bot - top) * fy;
    }

    function diffuseGaussian(src, dst, decay) {
        const w = simW;
        const h = simH;
        const k = decay / 16.0;
        for (let y = 1; y < h - 1; y++) {
            const row = y * w;
            const rowUp = row - w;
            const rowDn = row + w;
            for (let x = 1; x < w - 1; x++) {
                const sum =
                    (src[rowUp + x - 1] + src[rowUp + x + 1] + src[rowDn + x - 1] + src[rowDn + x + 1]) * 0.5 +
                    (src[rowUp + x] + src[row + x - 1] + src[row + x + 1] + src[rowDn + x]) +
                    src[row + x] * 10.0;
                dst[row + x] = sum * k;
            }
        }
        for (let x = 0; x < w; x++) {
            dst[x] = src[x] * decay * 0.72;
            dst[(h - 1) * w + x] = src[(h - 1) * w + x] * decay * 0.72;
        }
        for (let y = 0; y < h; y++) {
            dst[y * w] = src[y * w] * decay * 0.72;
            dst[y * w + (w - 1)] = src[y * w + (w - 1)] * decay * 0.72;
        }
    }

    function stepSimulation() {
        const w = simW;
        const h = simH;
        simElapsedSec += STEP_MS / 1000;

        if (simElapsedSec < 2.8) {
            const baseStrength = 0.08 * (1 - simElapsedSec / 2.8);
            const len = w * h;
            for (let i = 0; i < len; i++) {
                const km = kpiMask[i];
                if (km > 0) {
                    const target = km * 0.58;
                    if (trail[i] < target) {
                        trail[i] += (target - trail[i]) * baseStrength;
                    }
                }
            }
        }

        if (pointer.active && performance.now() - pointer.lastMove < 1400) {
            depositSpore(pointer.x, pointer.y, 0.14, 4);
        }

        for (let i = 0; i < AGENT_COUNT; i++) {
            let x = ax[i];
            let y = ay[i];
            let angle = aa[i];

            const cosA = Math.cos(angle);
            const sinA = Math.sin(angle);
            const cosL = Math.cos(angle - SENSOR_ANGLE);
            const sinL = Math.sin(angle - SENSOR_ANGLE);
            const cosR = Math.cos(angle + SENSOR_ANGLE);
            const sinR = Math.sin(angle + SENSOR_ANGLE);

            const wF = sampleBilinear(x + cosA * SENSOR_DIST, y + sinA * SENSOR_DIST);
            const wL = sampleBilinear(x + cosL * SENSOR_DIST, y + sinL * SENSOR_DIST);
            const wR = sampleBilinear(x + cosR * SENSOR_DIST, y + sinR * SENSOR_DIST);

            if (wF >= wL && wF >= wR) {
                angle += (Math.random() - 0.5) * 0.025;
            } else if (wF < wL && wF < wR) {
                if (Math.max(wL, wR) - wF > 0.002) {
                    angle += (Math.random() < 0.5 ? -1 : 1) * (TURN_SPEED * 0.65);
                } else {
                    angle += (Math.random() - 0.5) * 0.03;
                }
            } else if (wL > wR) {
                angle -= TURN_SPEED;
            } else if (wR > wL) {
                angle += TURN_SPEED;
            }

            x += Math.cos(angle) * MOVE_SPEED;
            y += Math.sin(angle) * MOVE_SPEED;

            if (x < 1) {
                x = 1;
                angle = Math.PI - angle + (Math.random() - 0.5) * 0.3;
            } else if (x > w - 2) {
                x = w - 2;
                angle = Math.PI - angle + (Math.random() - 0.5) * 0.3;
            }
            if (y < 1) {
                y = 1;
                angle = -angle + (Math.random() - 0.5) * 0.3;
            } else if (y > h - 2) {
                y = h - 2;
                angle = -angle + (Math.random() - 0.5) * 0.3;
            }

            ax[i] = x;
            ay[i] = y;
            aa[i] = angle;

            const idx = (y | 0) * w + (x | 0);
            const cur = trail[idx];
            trail[idx] = cur + DEPOSIT * (1.0 - cur);
            const curH = halo[idx];
            halo[idx] = curH + (DEPOSIT * 0.22) * (1.0 - curH);
        }

        diffuseGaussian(trail, trailNext, DECAY_TRAIL);
        let tmp = trail;
        trail = trailNext;
        trailNext = tmp;

        diffuseGaussian(halo, haloNext, DECAY_HALO);
        tmp = halo;
        halo = haloNext;
        haloNext = tmp;
    }

    function syncTrailBytes() {
        const len = simW * simH;
        for (let i = 0; i < len; i++) {
            const va = trail[i];
            const vb = halo[i];
            const p = i * 2;
            trailBytes[p] = va <= 0 ? 0 : Math.min(255, (Math.sqrt(Math.min(va, 1.0)) * 255) | 0);
            trailBytes[p + 1] = vb <= 0 ? 0 : Math.min(255, (Math.sqrt(Math.min(vb, 1.0)) * 255) | 0);
        }
    }

    initSimulationBuffers();
    syncTrailBytes();

    const vertexShaderSource = `
        attribute vec2 a_pos;
        void main() {
            gl_Position = vec4(a_pos, 0.0, 1.0);
        }
    `;

    const fragmentShaderSource = `
        precision mediump float;

        uniform sampler2D u_trail;
        uniform vec2 u_resolution;
        uniform vec2 u_texel;
        uniform float u_time;
        uniform float u_scroll;

        void scrollColors(float scroll, out vec3 bg, out vec3 deep, out vec3 mid, out vec3 high) {
            vec3 bg0 = vec3(0.014, 0.022, 0.017), d0 = vec3(0.022, 0.056, 0.040), m0 = vec3(0.062, 0.168, 0.096), h0 = vec3(0.135, 0.248, 0.145);
            vec3 bg1 = vec3(0.013, 0.021, 0.025), d1 = vec3(0.023, 0.058, 0.072), m1 = vec3(0.052, 0.160, 0.158), h1 = vec3(0.118, 0.242, 0.220);
            vec3 bg2 = vec3(0.019, 0.015, 0.012), d2 = vec3(0.060, 0.040, 0.022), m2 = vec3(0.165, 0.105, 0.048), h2 = vec3(0.255, 0.185, 0.090);

            float t1 = smoothstep(0.0, 0.5, scroll);
            float t2 = smoothstep(0.5, 1.0, scroll);

            bg   = mix(mix(bg0, bg1, t1), bg2, t2);
            deep = mix(mix(d0, d1, t1), d2, t2);
            mid  = mix(mix(m0, m1, t1), m2, t2);
            high = mix(mix(h0, h1, t1), h2, t2);
        }

        void main() {
            vec2 uv = gl_FragCoord.xy / u_resolution.xy;
            vec2 simUv = vec2(uv.x, 1.0 - uv.y);

            vec4 tex = texture2D(u_trail, simUv);
            float a = tex.r;
            float b = tex.a;

            float ax = texture2D(u_trail, simUv + vec2(u_texel.x, 0.0)).r -
                       texture2D(u_trail, simUv - vec2(u_texel.x, 0.0)).r;
            float ay = texture2D(u_trail, simUv + vec2(0.0, u_texel.y)).r -
                       texture2D(u_trail, simUv - vec2(0.0, u_texel.y)).r;
            float edge = clamp(length(vec2(ax, ay)) * 2.0, 0.0, 1.0);

            vec3 bg, deep, mid, high;
            scrollColors(u_scroll, bg, deep, mid, high);

            float breath = 0.96 + 0.04 * sin(u_time * 0.45 + uv.x * 2.5 + uv.y * 2.0);
            float val = clamp(a * breath, 0.0, 1.0);

            vec3 col = mix(bg, deep, smoothstep(0.05, 0.30, val));
            col = mix(col, mid, smoothstep(0.28, 0.62, val));
            col = mix(col, high, smoothstep(0.60, 0.94, val));
            col += (deep * 0.45) * smoothstep(0.08, 0.45, b) * (1.0 - smoothstep(0.28, 0.68, a));
            col += high * 0.05 * edge * smoothstep(0.18, 0.72, a);

            vec2 centered = uv - 0.5;
            float vig = smoothstep(0.95, 0.20, length(centered));
            col *= mix(0.65, 1.0, vig);

            gl_FragColor = vec4(col, 1.0);
        }
    `;

    let gl = null;
    let glCanvas = null;
    let glTexture = null;
    let uResolution, uTexel, uTime, uScroll;
    let fallbackCanvas = null;
    let fallbackCtx = null;
    let fallbackImageData = null;

    function compileShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    function sizeGlCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(window.innerWidth * dpr));
        const h = Math.max(1, Math.round(window.innerHeight * dpr));
        glCanvas.width = w;
        glCanvas.height = h;
        gl.viewport(0, 0, w, h);
    }

    function uploadFullTexture() {
        gl.bindTexture(gl.TEXTURE_2D, glTexture);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, simW, simH, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, trailBytes);
    }

    function setupWebGL() {
        try {
            glCanvas = document.createElement('canvas');
            gl = glCanvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
            if (!gl) return false;

            const vs = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
            const fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
            if (!vs || !fs) return false;

            const program = gl.createProgram();
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

            gl.useProgram(program);

            const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
            const vbo = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
            gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

            const aPos = gl.getAttribLocation(program, 'a_pos');
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

            glTexture = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, glTexture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            uploadFullTexture();

            gl.uniform1i(gl.getUniformLocation(program, 'u_trail'), 0);
            uResolution = gl.getUniformLocation(program, 'u_resolution');
            uTexel = gl.getUniformLocation(program, 'u_texel');
            uTime = gl.getUniformLocation(program, 'u_time');
            uScroll = gl.getUniformLocation(program, 'u_scroll');

            sizeGlCanvas();
            container.appendChild(glCanvas);
            return true;
        } catch (err) {
            return false;
        }
    }

    function setupFallback2D() {
        fallbackCanvas = document.createElement('canvas');
        fallbackCanvas.width = simW;
        fallbackCanvas.height = simH;
        fallbackCtx = fallbackCanvas.getContext('2d');
        fallbackImageData = fallbackCtx.createImageData(simW, simH);
        container.appendChild(fallbackCanvas);
    }

    const useWebGL = setupWebGL();
    if (!useWebGL) {
        setupFallback2D();
    }

    function renderFrame(timeSec, textureDirty) {
        scrollMix += (scrollTarget - scrollMix) * 0.08;

        if (useWebGL) {
            if (textureDirty) {
                gl.bindTexture(gl.TEXTURE_2D, glTexture);
                gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
                gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, simW, simH, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, trailBytes);
            }
            gl.uniform2f(uResolution, glCanvas.width, glCanvas.height);
            gl.uniform2f(uTexel, 1 / simW, 1 / simH);
            gl.uniform1f(uTime, timeSec);
            gl.uniform1f(uScroll, scrollMix);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else if (fallbackCtx) {
            const data = fallbackImageData.data;
            const len = simW * simH;
            for (let i = 0; i < len; i++) {
                const va = trailBytes[i * 2] / 255;
                const p = i * 4;
                data[p] = (8 + va * (42 + scrollMix * 34)) | 0;
                data[p + 1] = (14 + va * (68 - scrollMix * 16)) | 0;
                data[p + 2] = (11 + va * (36 + Math.sin(scrollMix * Math.PI) * 32)) | 0;
                data[p + 3] = 255;
            }
            fallbackCtx.putImageData(fallbackImageData, 0, 0);
        }
    }

    let rafId = null;
    let lastTime = performance.now();
    let accumulator = 0;

    function loop(now) {
        if (isTabHidden) {
            rafId = null;
            return;
        }
        const dt = Math.min(64, now - lastTime);
        lastTime = now;
        accumulator += dt;

        let stepped = false;
        let steps = 0;
        while (accumulator >= STEP_MS && steps < 2) {
            stepSimulation();
            accumulator -= STEP_MS;
            steps++;
            stepped = true;
        }
        if (steps === 2 && accumulator > STEP_MS) {
            accumulator = 0;
        }

        if (stepped) {
            syncTrailBytes();
        }
        renderFrame(now * 0.001, stepped);
        rafId = requestAnimationFrame(loop);
    }

    function startLoop() {
        if (!rafId && !isTabHidden) {
            lastTime = performance.now();
            accumulator = 0;
            rafId = requestAnimationFrame(loop);
        }
    }

    function stopLoop() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    renderFrame(0, false);
    startLoop();

    window.addEventListener('pointermove', (e) => {
        pointer.x = Math.min(0.99, Math.max(0.01, e.clientX / window.innerWidth));
        pointer.y = Math.min(0.99, Math.max(0.01, e.clientY / window.innerHeight));
        pointer.active = true;
        pointer.lastMove = performance.now();
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button, .card, header')) return;
        const nx = Math.min(0.98, Math.max(0.02, e.clientX / window.innerWidth));
        const ny = Math.min(0.98, Math.max(0.02, e.clientY / window.innerHeight));
        dropSporeBurst(nx, ny);
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            updateScrollTarget();
            const oldAspect = simW / simH;
            const newAspect = Math.max(window.innerWidth, 320) / Math.max(window.innerHeight, 320);
            if (Math.abs(oldAspect - newAspect) > 0.25) {
                initSimulationBuffers();
                syncTrailBytes();
                if (useWebGL) {
                    uploadFullTexture();
                } else if (fallbackCanvas) {
                    fallbackCanvas.width = simW;
                    fallbackCanvas.height = simH;
                    fallbackImageData = fallbackCtx.createImageData(simW, simH);
                }
            }

            if (useWebGL) {
                sizeGlCanvas();
            }
            renderFrame(performance.now() * 0.001, false);
        }, 140);
    });

    document.addEventListener('visibilitychange', () => {
        isTabHidden = document.hidden;
        if (isTabHidden) stopLoop();
        else startLoop();
    });
})();
