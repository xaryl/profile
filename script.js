(function () {
    let isHeroVisible = true;

    const THEME_STOPS = [
        { p: [107, 201, 119], a: [184, 160, 86] },
        { p: [86, 184, 171],  a: [122, 186, 138] },
        { p: [198, 152, 82],  a: [176, 114, 68] }
    ];

    function lerpRgb(c1, c2, t) {
        return [
            Math.round(c1[0] + (c2[0] - c1[0]) * t),
            Math.round(c1[1] + (c2[1] - c1[1]) * t),
            Math.round(c1[2] + (c2[2] - c1[2]) * t)
        ];
    }

    function getThemeColors(scrollT) {
        if (scrollT <= 0.5) {
            const t = scrollT / 0.5;
            return {
                p: lerpRgb(THEME_STOPS[0].p, THEME_STOPS[1].p, t),
                a: lerpRgb(THEME_STOPS[0].a, THEME_STOPS[1].a, t)
            };
        }
        const t = (scrollT - 0.5) / 0.5;
        return {
            p: lerpRgb(THEME_STOPS[1].p, THEME_STOPS[2].p, t),
            a: lerpRgb(THEME_STOPS[1].a, THEME_STOPS[2].a, t)
        };
    }

    let currentEmblemRgb = [42, 168, 92];

    function applyScrollTheme() {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrollT = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        const { p, a } = getThemeColors(scrollT);

        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--primary-color', `rgb(${p[0]}, ${p[1]}, ${p[2]})`);
        rootStyle.setProperty('--accent-gold', `rgb(${a[0]}, ${a[1]}, ${a[2]})`);
        rootStyle.setProperty('--card-border', `rgba(${p[0]}, ${p[1]}, ${p[2]}, 0.2)`);
        rootStyle.setProperty('--card-border-warm', `rgba(${a[0]}, ${a[1]}, ${a[2]}, 0.24)`);
        rootStyle.setProperty('--shadow-color', `rgba(${p[0]}, ${p[1]}, ${p[2]}, 0.18)`);
        rootStyle.setProperty('--glow-gold', `rgba(${a[0]}, ${a[1]}, ${a[2]}, 0.12)`);

        currentEmblemRgb = p;
    }

    const canvasHost = document.querySelector('.canvas');
    if (canvasHost) {
        const FBT_POLYS = [[0.52,0.5611,0.48,0.4111,0.48,0.5611],[0.52,0.5611,0.52,0.4111,0.48,0.4111],[0.48,0.4111,0.382,0.4444,0.48,0.5611],[0.52,0.5611,0.6,0.5056,0.52,0.4111],[0.6,0.4556,0.56,0.3389,0.52,0.4111],[0.6,0.4556,0.562,0.3333,0.56,0.3389],[0.382,0.5556,0.446,0.6667,0.48,0.5611],[0.56,0.6222,0.6,0.5056,0.52,0.5611],[0.618,0.5556,0.6,0.5056,0.56,0.6222],[0.562,0.3333,0.626,0.3333,0.56,0.2667],[0.6,0.5056,0.6,0.4556,0.52,0.4111],[0.6,0.4556,0.604,0.4444,0.562,0.3333],[0.606,0.1111,0.55,0.2222,0.56,0.2667],[0.566,0.6667,0.618,0.5556,0.56,0.6222],[0.382,0.3333,0.382,0.4444,0.446,0.3333],[0.446,0.3333,0.382,0.4444,0.48,0.4111],[0.446,0.6667,0.382,0.6667,0.446,0.7778],[0.382,0.4444,0.382,0.5556,0.48,0.5611],[0.634,0.6667,0.618,0.5556,0.566,0.6667],[0.634,0.6667,0.566,0.6667,0.63,0.7778],[0.446,0.2222,0.382,0.3333,0.446,0.3333],[0.382,0.5556,0.382,0.6667,0.446,0.6667],[0.604,0.4444,0.626,0.3333,0.562,0.3333],[0.63,0.7778,0.566,0.6667,0.56,0.75],[0.382,0.1111,0.382,0.2222,0.446,0.2222],[0.446,0.2222,0.382,0.2222,0.382,0.3333],[0.626,0.3333,0.626,0.2222,0.56,0.2667],[0.56,0.0389,0.52,0.0333,0.52,0.1944],[0.382,0.6667,0.382,0.7778,0.446,0.7778],[0.44,0.9667,0.48,0.9667,0.48,0.8056],[0.56,0.0389,0.52,0.1944,0.55,0.2222],[0.52,0.1944,0.52,0.0333,0.48,0.1944],[0.48,0.1944,0.44,0.0333,0.446,0.2222],[0.52,0.0333,0.48,0.0333,0.48,0.1944],[0.608,0.8889,0.63,0.7778,0.56,0.75],[0.608,0.8889,0.56,0.75,0.552,0.7778],[0.626,0.2222,0.606,0.1111,0.56,0.2667],[0.6,0.0944,0.56,0.0389,0.55,0.2222],[0.606,0.1111,0.6,0.0944,0.55,0.2222],[0.48,0.0333,0.44,0.0333,0.48,0.1944],[0.44,0.9667,0.48,0.8056,0.446,0.7778],[0.48,0.8056,0.48,0.9667,0.52,0.8056],[0.52,0.8056,0.56,0.9611,0.552,0.7778],[0.48,0.9667,0.52,0.9667,0.52,0.8056],[0.44,0.0333,0.382,0.1111,0.446,0.2222],[0.6,0.9111,0.608,0.8889,0.552,0.7778],[0.52,0.9667,0.56,0.9611,0.52,0.8056],[0.56,0.9611,0.6,0.9111,0.552,0.7778],[0.382,0.8889,0.44,0.9667,0.446,0.7778],[0.382,0.7778,0.382,0.8889,0.446,0.7778],[0.44,0.0333,0.4,0.0333,0.382,0.1111],[0.382,0.8889,0.4,0.9667,0.44,0.9667],[0.32,0.4278,0.28,0.4278,0.32,0.4444],[0.32,0.4444,0.28,0.4278,0.32,0.5556],[0.32,0.5556,0.28,0.5889,0.32,0.5833],[0.28,0.4278,0.28,0.5889,0.32,0.5556],[0.68,0.1944,0.68,0.0333,0.664,0.1111],[0.344,0.1111,0.32,0.0333,0.32,0.1944],[0.32,0.0333,0.28,0.1944,0.32,0.1944],[0.68,0.1944,0.72,0.1944,0.68,0.0333],[0.28,0.4278,0.24,0.4278,0.28,0.5889],[0.24,0.4278,0.24,0.5889,0.28,0.5889],[0.72,0.1944,0.72,0.0333,0.68,0.0333],[0.32,0.0333,0.28,0.0333,0.28,0.1944],[0.76,0.0333,0.72,0.0333,0.72,0.1944],[0.28,0.0333,0.24,0.1944,0.28,0.1944],[0.24,0.4278,0.2,0.4278,0.24,0.5889],[0.2,0.4278,0.2,0.5889,0.24,0.5889],[0.28,0.0333,0.24,0.0333,0.24,0.1944],[0.8,0.0333,0.76,0.0333,0.754,0.2222],[0.754,0.2222,0.76,0.0333,0.72,0.1944],[0.818,0.3333,0.754,0.2222,0.754,0.3333],[0.818,0.4444,0.754,0.3333,0.754,0.4444],[0.818,0.4444,0.754,0.4444,0.754,0.5556],[0.818,0.4444,0.754,0.5556,0.818,0.5556],[0.754,0.5556,0.754,0.6667,0.818,0.5556],[0.818,0.6667,0.754,0.6667,0.754,0.7778],[0.24,0.0333,0.2,0.1944,0.24,0.1944],[0.818,0.5556,0.754,0.6667,0.818,0.6667],[0.818,0.6667,0.754,0.7778,0.818,0.7778],[0.818,0.4444,0.818,0.3333,0.754,0.3333],[0.818,0.7778,0.754,0.7778,0.754,0.8889],[0.114,0.5556,0.178,0.6667,0.2,0.5889],[0.114,0.5556,0.2,0.5889,0.2,0.4278],[0.818,0.3333,0.818,0.2222,0.754,0.2222],[0.818,0.8889,0.818,0.7778,0.754,0.8889],[0.16,0.0333,0.178,0.2222,0.2,0.1944],[0.818,0.2222,0.8,0.0333,0.754,0.2222],[0.24,0.0333,0.2,0.0333,0.2,0.1944],[0.76,0.9667,0.8,0.9667,0.754,0.8889],[0.8,0.9667,0.818,0.8889,0.754,0.8889],[0.818,0.2222,0.84,0.1944,0.8,0.0333],[0.84,0.1944,0.84,0.0333,0.8,0.0333],[0.2,0.0333,0.16,0.0333,0.2,0.1944],[0.114,0.3333,0.114,0.4444,0.178,0.3333],[0.178,0.3333,0.114,0.4444,0.2,0.4278],[0.114,0.7778,0.178,0.8889,0.178,0.7778],[0.114,0.8889,0.16,0.9667,0.178,0.8889],[0.114,0.6667,0.178,0.7778,0.178,0.6667],[0.114,0.3333,0.178,0.3333,0.178,0.2222],[0.114,0.4444,0.114,0.5556,0.2,0.4278],[0.114,0.2222,0.114,0.3333,0.178,0.2222],[0.114,0.5556,0.114,0.6667,0.178,0.6667],[0.84,0.1944,0.88,0.1944,0.84,0.0333],[0.114,0.1111,0.114,0.2222,0.178,0.2222],[0.114,0.6667,0.114,0.7778,0.178,0.7778],[0.16,0.0333,0.114,0.1111,0.178,0.2222],[0.114,0.7778,0.114,0.8889,0.178,0.8889],[0.88,0.1944,0.88,0.0333,0.84,0.0333],[0.16,0.0333,0.12,0.0333,0.114,0.1111],[0.114,0.8889,0.12,0.9667,0.16,0.9667],[0.88,0.1944,0.906,0.1111,0.88,0.0333]];
        const KPI_POLYS = [[0.468,0.4444,0.532,0.3333,0.468,0.3333],[0.468,0.4444,0.532,0.4444,0.532,0.3333],[0.56,0.6111,0.56,0.45,0.532,0.4444],[0.468,0.4444,0.468,0.5556,0.532,0.4444],[0.532,0.3333,0.468,0.2222,0.468,0.3333],[0.532,0.3333,0.532,0.2222,0.468,0.2222],[0.532,0.2222,0.468,0.1111,0.468,0.2222],[0.532,0.6667,0.56,0.6111,0.532,0.4444],[0.56,0.6111,0.6,0.45,0.56,0.45],[0.468,0.5556,0.532,0.6667,0.532,0.4444],[0.48,0.0333,0.468,0.1111,0.52,0.0333],[0.468,0.5556,0.468,0.6667,0.532,0.6667],[0.6,0.6111,0.62,0.4444,0.6,0.45],[0.52,0.0333,0.468,0.1111,0.532,0.2222],[0.56,0.6111,0.6,0.6111,0.6,0.45],[0.52,0.0333,0.532,0.2222,0.56,0.1944],[0.56,0.0333,0.52,0.0333,0.56,0.1944],[0.674,0.5556,0.64,0.4111,0.62,0.4444],[0.6,0.1944,0.56,0.0333,0.56,0.1944],[0.468,0.6667,0.468,0.7778,0.532,0.6667],[0.468,0.7778,0.532,0.7778,0.532,0.6667],[0.6,0.1944,0.6,0.0333,0.56,0.0333],[0.6,0.6111,0.64,0.6056,0.62,0.4444],[0.64,0.4111,0.704,0.4444,0.652,0.3333],[0.64,0.0389,0.6,0.0333,0.6,0.1944],[0.64,0.0389,0.6,0.1944,0.636,0.2222],[0.404,0.1111,0.4,0.0333,0.4,0.1222],[0.4,0.1222,0.36,0.0333,0.37,0.2222],[0.37,0.2222,0.32,0.1333,0.36,0.2611],[0.294,0.2222,0.338,0.3333,0.36,0.2611],[0.32,0.7778,0.394,0.7778,0.372,0.6667],[0.32,0.7778,0.372,0.6667,0.36,0.6111],[0.348,0.5556,0.298,0.6667,0.36,0.6111],[0.468,0.7778,0.468,0.8889,0.532,0.7778],[0.28,0.2722,0.32,0.3944,0.338,0.3333],[0.28,0.5833,0.298,0.6667,0.348,0.5556],[0.468,0.8889,0.532,0.8889,0.532,0.7778],[0.64,0.6056,0.674,0.5556,0.62,0.4444],[0.68,0.0944,0.636,0.2222,0.64,0.2333],[0.68,0.0944,0.64,0.0389,0.636,0.2222],[0.68,0.0944,0.64,0.2333,0.686,0.1111],[0.674,0.5556,0.68,0.5444,0.64,0.4111],[0.4,0.0333,0.36,0.0333,0.4,0.1222],[0.4,0.9667,0.418,0.8889,0.4,0.8],[0.36,0.0333,0.328,0.1111,0.37,0.2222],[0.328,0.1111,0.32,0.1333,0.37,0.2222],[0.68,0.5444,0.704,0.4444,0.64,0.4111],[0.686,0.1111,0.64,0.2333,0.708,0.2222],[0.468,0.8889,0.48,0.9667,0.532,0.8889],[0.48,0.9667,0.52,0.9667,0.532,0.8889],[0.708,0.2222,0.64,0.2333,0.652,0.3333],[0.32,0.1333,0.294,0.2222,0.36,0.2611],[0.32,0.3944,0.262,0.3333,0.32,0.4278],[0.704,0.4444,0.714,0.3333,0.652,0.3333],[0.714,0.3333,0.708,0.2222,0.652,0.3333],[0.294,0.2222,0.28,0.2722,0.338,0.3333],[0.28,0.5833,0.348,0.5556,0.324,0.4444],[0.394,0.7778,0.344,0.8889,0.4,0.8],[0.28,0.5833,0.324,0.4444,0.32,0.4278],[0.298,0.6667,0.32,0.7778,0.36,0.6111],[0.344,0.8889,0.4,0.9667,0.4,0.8],[0.24,0.4056,0.28,0.5833,0.32,0.4278],[0.32,0.7778,0.344,0.8889,0.394,0.7778],[0.28,0.2722,0.262,0.3333,0.32,0.3944],[0.344,0.8889,0.36,0.9667,0.4,0.9667],[0.262,0.3333,0.24,0.4056,0.32,0.4278],[0.236,0.6667,0.24,0.6556,0.16,0.5556],[0.24,0.4056,0.24,0.6556,0.28,0.5833],[0.16,0.5556,0.24,0.6556,0.24,0.4056],[0.16,0.6667,0.226,0.7778,0.236,0.6667],[0.16,0.3333,0.16,0.4444,0.226,0.3333],[0.226,0.3333,0.16,0.4444,0.24,0.4056],[0.226,0.1111,0.16,0.2222,0.226,0.2222],[0.826,0.2222,0.762,0.1111,0.762,0.2222],[0.826,0.1111,0.8,0.0333,0.762,0.1111],[0.826,0.3333,0.762,0.2222,0.762,0.3333],[0.826,0.4444,0.762,0.3333,0.762,0.4444],[0.826,0.4444,0.762,0.4444,0.762,0.5556],[0.826,0.4444,0.762,0.5556,0.826,0.5556],[0.762,0.5556,0.762,0.6667,0.826,0.5556],[0.826,0.5556,0.762,0.6667,0.826,0.6667],[0.826,0.4444,0.826,0.3333,0.762,0.3333],[0.2,0.9667,0.226,0.8889,0.16,0.8889],[0.826,0.3333,0.826,0.2222,0.762,0.2222],[0.826,0.6667,0.762,0.6667,0.762,0.7778],[0.16,0.3333,0.226,0.3333,0.226,0.2222],[0.16,0.2222,0.16,0.3333,0.226,0.2222],[0.826,0.7778,0.826,0.6667,0.762,0.7778],[0.826,0.2222,0.826,0.1111,0.762,0.1111],[0.16,0.1111,0.16,0.2222,0.226,0.1111],[0.16,0.4444,0.16,0.5556,0.24,0.4056],[0.2,0.0333,0.16,0.1111,0.226,0.1111],[0.16,0.5556,0.16,0.6667,0.236,0.6667],[0.762,0.8889,0.826,0.7778,0.762,0.7778],[0.2,0.0333,0.16,0.0333,0.16,0.1111],[0.16,0.7778,0.226,0.8889,0.226,0.7778],[0.762,0.8889,0.826,0.8889,0.826,0.7778],[0.16,0.6667,0.16,0.7778,0.226,0.7778],[0.8,0.9667,0.826,0.8889,0.762,0.8889],[0.16,0.7778,0.16,0.8889,0.226,0.8889],[0.16,0.8889,0.16,0.9611,0.2,0.9667]];
        const VOID_POLY = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
        const COUNT = FBT_POLYS.length;

        const emblemCanvas = document.createElement('canvas');
        emblemCanvas.className = 'emblem-canvas';
        canvasHost.appendChild(emblemCanvas);
        const ctx = emblemCanvas.getContext('2d');

        const delays = new Float32Array(COUNT);
        const kpiAlpha = new Float32Array(COUNT);
        const fbtAlpha = new Float32Array(COUNT);
        for (let i = 0; i < COUNT; i++) {
            delays[i] = Math.random() * 480;
            kpiAlpha[i] = 0.2 + ((i * 7) % 8) * 0.085;
            fbtAlpha[i] = 0.2 + ((i * 3 + 2) % 8) * 0.085;
        }

        const DURATION = 450;
        const HOLD_MS = 2200;
        let isFbt = false;
        let isMorphing = false;
        let morphStart = 0;
        let lastHoldSwitch = performance.now() - (HOLD_MS - 450);
        let widthPx = 0;
        let heightPx = 0;

        function easeOutBackBezier(x) {
            if (x <= 0) return 0;
            if (x >= 1) return 1;
            const cx = 3 * 0.175;
            const bx = 3 * (0.32 - 0.175) - cx;
            const ax = 1 - cx - bx;
            let t = x;
            for (let i = 0; i < 4; i++) {
                const xt = ((ax * t + bx) * t + cx) * t - x;
                const dx = (3 * ax * t + 2 * bx) * t + cx;
                if (Math.abs(dx) < 1e-5) break;
                t -= xt / dx;
            }
            const cy = 3 * 0.885;
            const by = 3 * (1.275 - 0.885) - cy;
            const ay = 1 - cy - by;
            return ((ay * t + by) * t + cy) * t;
        }

        function resizeEmblem() {
            const rect = canvasHost.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const targetW = Math.max(210, rect.width || 600);
            const targetH = Math.min(rect.height || 300, targetW * (3 / 8));
            const finalW = targetH * (8 / 3);
            widthPx = Math.round(finalW * dpr);
            heightPx = Math.round(targetH * dpr);
            emblemCanvas.width = widthPx;
            emblemCanvas.height = heightPx;
            drawEmblem(isMorphing ? performance.now() : morphStart + 2000);
        }

        function drawEmblem(now) {
            if (!ctx || !widthPx || !heightPx) return;
            ctx.clearRect(0, 0, widthPx, heightPx);

            let stillAnimating = false;
            const elapsed = now - morphStart;
            const [r, g, b] = currentEmblemRgb;

            for (let i = 0; i < COUNT; i++) {
                const from = isFbt ? KPI_POLYS[i] || VOID_POLY : FBT_POLYS[i];
                const to = isFbt ? FBT_POLYS[i] : KPI_POLYS[i] || VOID_POLY;
                const aFrom = isFbt ? kpiAlpha[i] : fbtAlpha[i];
                const aTo = isFbt ? fbtAlpha[i] : kpiAlpha[i];

                let rawT = isMorphing ? (elapsed - delays[i]) / DURATION : 1;
                if (rawT < 0) {
                    rawT = 0;
                    stillAnimating = true;
                } else if (rawT < 1) {
                    stillAnimating = true;
                } else {
                    rawT = 1;
                }

                const t = rawT === 1 ? 1 : rawT === 0 ? 0 : easeOutBackBezier(rawT);
                const alpha = aFrom + (aTo - aFrom) * rawT;
                if (alpha <= 0.01) continue;

                const x0 = (from[0] + (to[0] - from[0]) * t) * widthPx;
                const y0 = (from[1] + (to[1] - from[1]) * t) * heightPx;
                const x1 = (from[2] + (to[2] - from[2]) * t) * widthPx;
                const y1 = (from[3] + (to[3] - from[3]) * t) * heightPx;
                const x2 = (from[4] + (to[4] - from[4]) * t) * widthPx;
                const y2 = (from[5] + (to[5] - from[5]) * t) * heightPx;

                if (Math.abs((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) < 0.25) continue;

                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.closePath();
                ctx.fill();
            }

            if (isMorphing && !stillAnimating) {
                isMorphing = false;
                lastHoldSwitch = now;
            }
        }

        let lastColorKey = '';
        function emblemTick(now) {
            if (isHeroVisible) {
                const colorKey = currentEmblemRgb.join(',');
                if (isMorphing) {
                    drawEmblem(now);
                    lastColorKey = colorKey;
                } else if (now - lastHoldSwitch >= HOLD_MS) {
                    isFbt = !isFbt;
                    isMorphing = true;
                    morphStart = now;
                    drawEmblem(now);
                    lastColorKey = colorKey;
                } else if (colorKey !== lastColorKey) {
                    drawEmblem(now);
                    lastColorKey = colorKey;
                }
            }
            requestAnimationFrame(emblemTick);
        }

        const heroSection = document.querySelector('.me');
        if (heroSection && 'IntersectionObserver' in window) {
            const heroObs = new IntersectionObserver(
                (entries) => {
                    isHeroVisible = entries[0].isIntersecting;
                },
                { threshold: 0.05 }
            );
            heroObs.observe(heroSection);
        }

        resizeEmblem();
        window.addEventListener('resize', resizeEmblem);
        requestAnimationFrame(emblemTick);
    }

    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    function closeMobileMenu() {
        if (!mobileMenuToggle || !navLinks) return;
        mobileMenuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }

    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active', isOpen);
            mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        document.querySelectorAll('.nav-links a').forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMobileMenu();
                mobileMenuToggle.focus();
            }
        });
    }

    const sections = document.querySelectorAll('.content-section');
    if ('IntersectionObserver' in window) {
        sections.forEach((section) => {
            section.classList.add('reveal-pending');
            section.querySelectorAll('.card').forEach((card) => card.classList.add('reveal-pending'));
        });

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const section = entry.target;
                    section.classList.remove('reveal-pending');
                    section.classList.add('animate');

                    const sectionTitle = section.querySelector('h2');
                    if (sectionTitle) {
                        sectionTitle.classList.add('shimmer');
                        setTimeout(() => sectionTitle.classList.remove('shimmer'), 950);
                    }

                    const cards = section.querySelectorAll('.card');
                    cards.forEach((card, index) => {
                        setTimeout(() => {
                            card.classList.remove('reveal-pending');
                            card.classList.add('animate');
                        }, index * 70);
                    });

                    obs.unobserve(section);
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
        );

        sections.forEach((section) => observer.observe(section));
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            const header = document.querySelector('header');
            const headerHeight = header ? header.offsetHeight : 0;
            const targetPosition = target.offsetTop - headerHeight - 16;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        });
    });

    const header = document.querySelector('header');
    function onScrollUpdate() {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 24);
        }
        applyScrollTheme();
    }
    window.addEventListener('scroll', onScrollUpdate, { passive: true });
    window.addEventListener('resize', applyScrollTheme, { passive: true });
    onScrollUpdate();

    document.querySelectorAll('.card').forEach((card) => {
        card.addEventListener(
            'pointermove',
            (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            },
            { passive: true }
        );
    });

    (function () {
        const state = { fast: false, good: false, cheap: false };
        const SWITCH_DELAY = 250;
        const toggles = document.querySelectorAll('.fgc-toggle-wrapper');

        function updateVisuals() {
            toggles.forEach((toggle) => {
                const id = toggle.dataset.id;
                const isOn = state[id];
                const track = toggle.querySelector('.fgc-track');
                if (!track) return;
                track.classList.toggle('active', isOn);
                track.setAttribute('aria-checked', String(isOn));
            });
        }

        function animatePaw(targetId) {
            const targetToggle = document.querySelector(`.fgc-toggle-wrapper[data-id="${targetId}"]`);
            if (!targetToggle) return;
            const paw = targetToggle.querySelector('.fgc-paw-container');
            if (!paw) return;

            paw.classList.remove('animate-paw-push');
            void paw.offsetWidth;
            paw.classList.add('animate-paw-push');

            paw.addEventListener(
                'animationend',
                () => {
                    paw.classList.remove('animate-paw-push');
                },
                { once: true }
            );
        }

        function handleToggle(id) {
            state[id] = !state[id];
            updateVisuals();

            if (state.fast && state.good && state.cheap) {
                let toDisable = '';
                if (id === 'cheap') toDisable = 'fast';
                if (id === 'good') toDisable = 'fast';
                if (id === 'fast') toDisable = 'cheap';

                animatePaw(toDisable);

                setTimeout(() => {
                    state[toDisable] = false;
                    updateVisuals();
                }, SWITCH_DELAY);
            }
        }

        toggles.forEach((toggle) => {
            const id = toggle.dataset.id;
            const track = toggle.querySelector('.fgc-track');
            if (track) {
                track.setAttribute('role', 'switch');
                track.setAttribute('tabindex', '0');
                track.setAttribute('aria-label', id.charAt(0).toUpperCase() + id.slice(1));
                track.addEventListener('keydown', (e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        handleToggle(id);
                    }
                });
            }
            toggle.addEventListener('click', () => handleToggle(id));
        });

        updateVisuals();
    })();
})();
