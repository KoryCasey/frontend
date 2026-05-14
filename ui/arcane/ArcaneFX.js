// ============================================================
// SHADOWSKINGS — ARCANE FX ENGINE v2 (WORLD-SPACE SHADOWMERE)
// Safe version — no DOM, no SVG, no modules, no breakage
// ============================================================

window.ArcaneFX = {

    MAX_ACTIVE_FX: 3,
    BASE_DURATION_MS: 10000,

    activeFX: [],

    // ------------------------------------------------------------
    // Size classes + scaling
    // ------------------------------------------------------------
    getSizeClass(radius) {
        if (radius < 80) return "small";
        if (radius < 140) return "medium";
        if (radius < 200) return "large";
        if (radius < 260) return "summon";
        return "world";
    },

    getRadiusScale(radius) {
        if (radius < 80) return 1.25;
        if (radius < 140) return 1.5;
        if (radius < 200) return 2.0;
        if (radius < 260) return 2.5;
        return 3.0;
    },

    getGlyphCount(sizeClass) {
        switch (sizeClass) {
            case "small": return 8;
            case "medium": return 12;
            default: return 16;
        }
    },

    // Hybrid intensity curve
    getIntensity(tNorm) {
        if (tNorm <= 0.3) return 1.0;
        if (tNorm <= 0.7) {
            const f = (tNorm - 0.3) / 0.4;
            return 1.0 - 0.6 * f;
        }
        const f = (tNorm - 0.7) / 0.3;
        return 0.6 + 0.4 * f;
    },

    // ------------------------------------------------------------
    // PUBLIC API — matches your existing arcanePanel
    // ------------------------------------------------------------
    cast(spellId, targetSeat = null) {
        const spell =
            ArcaneData.spells.find(s => s.id === spellId) ||
            ArcaneData.worldSpells.find(s => s.id === spellId);

        if (!spell) return console.error("Unknown spell:", spellId);

        this.spawnCasterFX({
            type: "spell",
            color: spell.color,
            baseRadius: spell.radius,
            duration: this.BASE_DURATION_MS
        });

        if (targetSeat) {
            this.spawnTargetFX(targetSeat, {
                type: "spellImpact",
                color: spell.color,
                baseRadius: spell.radius * 1.4,
                duration: this.BASE_DURATION_MS
            });
        }
    },

    summon(id, targetSeat = null) {
        const s = ArcaneData.summons.find(x => x.id === id);
        if (!s) return;

        this.spawnCasterFX({
            type: "summon",
            color: s.color,
            baseRadius: s.radius,
            duration: this.BASE_DURATION_MS
        });

        if (targetSeat) {
            this.spawnTargetFX(targetSeat, {
                type: "summonCircle",
                color: s.color,
                baseRadius: s.radius * 1.2,
                duration: this.BASE_DURATION_MS
            });
        }
    },

    ritual(id, targetSeat = null) {
        const r = ArcaneData.rituals.find(x => x.id === id);
        if (!r) return;

        this.spawnCasterFX({
            type: "ritual",
            color: r.color,
            baseRadius: r.radius,
            duration: this.BASE_DURATION_MS,
            pulse: true
        });

        if (targetSeat) {
            this.spawnTargetFX(targetSeat, {
                type: "ritualCircle",
                color: r.color,
                baseRadius: r.radius * 1.3,
                duration: this.BASE_DURATION_MS,
                pulse: true
            });
        }
    },

    shield(color = "#6d28d9", targetSeat = null, minutes = 60) {
        const durationMs = minutes * 60 * 1000;

        this.spawnCasterFX({
            type: "shieldCaster",
            color,
            baseRadius: 120,
            duration: durationMs,
            pulse: true
        });

        if (targetSeat) {
            this.spawnTargetFX(targetSeat, {
                type: "shieldFull",
                color,
                baseRadius: 180,
                duration: durationMs,
                pulse: true
            });
        }
    },

    // ------------------------------------------------------------
    // FX creation
    // ------------------------------------------------------------
    spawnCasterFX(config) {
        const fx = this.createFX({
            ...config,
            x: worldMapState.player.x,
            y: worldMapState.player.y
        });
        this.pushFX(fx);
    },

    spawnTargetFX(seat, config) {
        const fx = this.createFX({
            ...config,
            x: seat.x,
            y: seat.y
        });
        this.pushFX(fx);
    },

    createFX(params) {
        const baseRadius = params.baseRadius || 80;
        const sizeClass = this.getSizeClass(baseRadius);

        return {
            type: params.type,
            color: params.color,
            start: performance.now(),
            duration: params.duration,
            pulse: !!params.pulse,

            baseRadius,
            radiusScale: this.getRadiusScale(baseRadius),
            sizeClass,
            glyphCount: this.getGlyphCount(sizeClass),

            x: params.x,
            y: params.y
        };
    },

    pushFX(fx) {
        while (this.activeFX.length >= this.MAX_ACTIVE_FX) {
            this.activeFX.shift();
        }
        this.activeFX.push(fx);
    },

    update() {},

    // ------------------------------------------------------------
    // GLYPH HELPERS
    // ------------------------------------------------------------
    drawGlyph(ctx, x, y, size, rot, color, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.7, 0);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.7, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.restore();
    },

    renderGlyphConstellation(ctx, fx, cx, cy, radius, tNorm, alphaBase) {
        const count = fx.glyphCount;
        const baseRot = tNorm * Math.PI * 0.6;

        const rings = [
            { rMul: 0.45, speed: 1.0 },
            { rMul: 0.75, speed: 0.7 },
            { rMul: 1.05, speed: 0.5 }
        ];

        for (let i = 0; i < count; i++) {
            const ringIndex = Math.floor(i / Math.ceil(count / rings.length));
            const ring = rings[Math.min(ringIndex, rings.length - 1)];

            const frac = (i % Math.ceil(count / rings.length)) /
                         Math.max(1, Math.ceil(count / rings.length));

            const angle = baseRot * ring.speed + frac * Math.PI * 2 + ringIndex * 0.4;
            const r = radius * ring.rMul;

            const gx = cx + Math.cos(angle) * r;
            const gy = cy + Math.sin(angle) * r;

            const size = 8 + ringIndex * 3;
            const rot = angle + tNorm * Math.PI * (0.4 + ringIndex * 0.2);
            const alpha = 0.45 * alphaBase;

            this.drawGlyph(ctx, gx, gy, size, rot, fx.color, alpha);
        }
    },

    // ------------------------------------------------------------
    // RENDER (world-space)
    // ------------------------------------------------------------
    renderInside(ctx) {
        const now = performance.now();

        for (const fx of this.activeFX) {
            const t = (now - fx.start) / fx.duration;
            if (t > 1.05) continue;

            const tNorm = Math.min(Math.max(t, 0), 1);
            const intensity = this.getIntensity(tNorm);

            const alphaBase = fx.pulse
                ? 0.5 + Math.sin(tNorm * Math.PI * 4) * 0.3
                : intensity;

            const cx = fx.x;
            const cy = fx.y;

            const radius = fx.baseRadius * fx.radiusScale * (1 + tNorm * 0.2);

            ctx.save();

            // Aura
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.35 * intensity;
            ctx.fillStyle = fx.color;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 1.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Center pulse
            ctx.globalAlpha = 0.9 * intensity;
            ctx.fillStyle = fx.color;
            ctx.beginPath();
            ctx.arc(cx, cy, 12, 0, Math.PI * 2);
            ctx.fill();

            // Rings
            if (fx.type === "spell" || fx.type === "summon" || fx.type === "ritual") {
                ctx.globalAlpha = alphaBase;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Constellation
            if (fx.type === "spell" || fx.type === "summon" || fx.type === "ritual") {
                this.renderGlyphConstellation(ctx, fx, cx, cy, radius, tNorm, alphaBase);
            }

            // Inner void ring
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.35 * alphaBase;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            ctx.restore();
        }
    }
};
