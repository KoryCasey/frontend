// ===============================================
// SHADOWSKINGS — MAP UNITS SYSTEM (FIXED VERSION)
// Heroes now use the SAME portrait images as UI
// ===============================================

console.log("[MapUnits] Loaded");

const MapUnits = {
    units: [],
    sprites: {},
    marches: [],

    init() {
        this.loadSprites();
        console.log("[MapUnits] Initialized");
    },

    // ============================================================
    // LOAD SPRITES (FIXED)
    // ============================================================
    loadSprites() {
        const basePath = "assets/sprites/mapunits/";
        const heroPortraitPath = "assets/portraits/heroes/";

        // Mission sprites stay the same
        const spriteMap = {
            attack: basePath + "attackunit_shadowmere.png",
            scout: basePath + "scoutunit_shadowmere.png",
            reinforce: basePath + "reinforceunit_shadowmere.png",
            loot: basePath + "thiefunit_shadowmere.png",
            thief: basePath + "thiefunit_shadowmere.png",
            sabotage: basePath + "sabotageunit_shadowmere.png",

            // ⭐ FIXED — HEROES NOW USE REAL PORTRAITS
            hero_kael: heroPortraitPath + "kael.png",
            hero_ardyn: heroPortraitPath + "ardyn.png",
            hero_uncrowned: heroPortraitPath + "uncrowned.png"
        };

        for (const [type, src] of Object.entries(spriteMap)) {
            const img = new Image();
            img.src = src;
            this.sprites[type] = img;
        }
    },

    // ============================================================
    // SPAWN MISSION (FIXED HERO NAME MATCHING)
    // ============================================================
    spawnMission(type, selection) {
        const playerState = window.playerState || {};
        const originX = playerState.worldX || 0;
        const originY = playerState.worldY || 0;

        let targetX = 0;
        let targetY = 0;

        // MODE A — Map click missions
        if (typeof selection.worldX === "number" && typeof selection.worldY === "number") {
            targetX = selection.worldX;
            targetY = selection.worldY;
        }

        // MODE B — Operations missions ("123,456")
        else if (typeof selection.target === "string" && selection.target.includes(",")) {
            const [sx, sy] = selection.target.split(",").map(v => parseFloat(v.trim()));
            if (!isNaN(sx) && !isNaN(sy)) {
                targetX = sx;
                targetY = sy;
            } else {
                console.warn("[MapUnits] Invalid target string:", selection.target);
                return;
            }
        }

        else {
            console.warn("[MapUnits] Invalid selection for mission:", type, selection);
            return;
        }

        // ⭐ FIXED — HERO NAME NORMALIZATION
        if (selection.heroName) {
            const name = selection.heroName.trim().toLowerCase();

            if (name === "kael") type = "hero_kael";
            else if (name === "ardyn") type = "hero_ardyn";
            else if (name === "uncrowned" || name === "the uncrowned") type = "hero_uncrowned";
        }

        const id = crypto.randomUUID
            ? crypto.randomUUID()
            : ("unit_" + Date.now() + "_" + Math.floor(Math.random() * 100000));

        const unit = {
            id,
            type,
            phase: "outbound",
            x: originX,
            y: originY,
            originX,
            originY,
            targetX,
            targetY,
            speed: 1.5,
            createdAt: Date.now(),
            facingLeft: false,
            selectionSnapshot: selection
        };

        this.units.push(unit);
        this.addMarchRecord(unit);

        console.log("[MapUnits] Spawned mission unit:", unit);
    },

    addMarchRecord(unit) {
        const march = {
            id: unit.id,
            type: unit.type,
            phase: unit.phase,
            originX: unit.originX,
            originY: unit.originY,
            targetX: unit.targetX,
            targetY: unit.targetY,
            createdAt: unit.createdAt
        };

        this.marches.push(march);
        console.log("[MapUnits] March added:", march);
    },

    updateMarchRecord(unit) {
        const march = this.marches.find(m => m.id === unit.id);
        if (!march) return;
        march.phase = unit.phase;
    },

    removeMarchRecord(unit) {
        this.marches = this.marches.filter(m => m.id !== unit.id);
    },

    // ============================================================
    // MOVEMENT LOOP
    // ============================================================
    update() {
        if (!this.units.length) return;

        for (const unit of this.units) {
            if (unit.phase === "completed") continue;

            const targetX = (unit.phase === "outbound") ? unit.targetX : unit.originX;
            const targetY = (unit.phase === "outbound") ? unit.targetY : unit.originY;

            const dx = targetX - unit.x;
            const dy = targetY - unit.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            unit.facingLeft = dx < 0;

            if (dist < 20) {
                if (unit.phase === "outbound") {
                    this.onOutboundArrival(unit);
                } else if (unit.phase === "returning") {
                    this.onReturnArrival(unit);
                }
                continue;
            }

            const step = unit.speed;
            const nx = (dx / dist) * step;
            const ny = (dy / dist) * step;

            unit.x += nx;
            unit.y += ny;
        }

        this.units = this.units.filter(u => u.phase !== "completed");
    },

    onOutboundArrival(unit) {
        console.log("[MapUnits] Outbound arrival:", unit);

        this.resolveMission(unit);

        unit.phase = "returning";
        this.updateMarchRecord(unit);
    },

    onReturnArrival(unit) {
        console.log("[MapUnits] Return arrival:", unit);

        unit.phase = "completed";
        this.removeMarchRecord(unit);
    },

    // ============================================================
    // MISSION RESOLUTION
    // ============================================================
    resolveMission(unit) {
        try {
            switch (unit.type) {
                case "attack":
                case "hero_kael":
                case "hero_ardyn":
                case "hero_uncrowned":
                    window.CombatEngine?.resolveWorldAttack?.(unit);
                    this.writeReport("combat", unit, { outcome: "pending_engine", type: unit.type });
                    break;

                case "scout":
                    window.ScoutEngine?.resolveWorldScout?.(unit);
                    this.writeReport("scouting", unit, { outcome: "pending_engine", type: "scout" });

                    if (unit.selectionSnapshot?.isStash) {
                        console.log("[MapUnits] Scout reached stash:", unit.selectionSnapshot.seatId);
                        StashSystem.removeAndRespawn(unit.selectionSnapshot.seatId);
                    }
                    break;

                case "reinforce":
                    window.ArmyMovementEngine?.resolveReinforce?.(unit);
                    this.writeReport("reinforce", unit, { outcome: "pending_engine", type: "reinforce" });
                    break;

                case "sabotage":
                    window.SabotageEngine?.resolveWorldSabotage?.(unit);
                    this.writeReport("sabotage", unit, { outcome: "pending_engine", type: "sabotage" });
                    break;

                case "loot":
                case "thief":
                    window.LootEngine?.resolveWorldLoot?.(unit);
                    this.writeReport("loot", unit, { outcome: "pending_engine", type: "loot" });
                    break;

                default:
                    console.warn("[MapUnits] Unknown mission type:", unit.type);
                    break;
            }
        } catch (err) {
            console.error("[MapUnits] Error resolving mission:", err);
        }
    },

    writeReport(category, unit, payload) {
        const report = {
            id: unit.id,
            category,
            type: unit.type,
            createdAt: Date.now(),
            origin: { x: unit.originX, y: unit.originY },
            target: { x: unit.targetX, y: unit.targetY },
            selection: unit.selectionSnapshot,
            payload
        };

        console.log(`[MapUnits] Report generated (${category}):`, report);

        if (!window.ReportBuffer) window.ReportBuffer = [];
        window.ReportBuffer.push(report);
    },

    // ============================================================
    // REFRESH-SAFE PATCHING
    // ============================================================
    updateUnit(unitData) {
        const u = this.units.find(x => x.id === unitData.id);
        if (!u) return;

        if (unitData.x !== undefined) u.x = unitData.x;
        if (unitData.y !== undefined) u.y = unitData.y;
        if (unitData.phase !== undefined) u.phase = unitData.phase;
        if (unitData.targetX !== undefined) u.targetX = unitData.targetX;
        if (unitData.targetY !== undefined) u.targetY = unitData.targetY;
    },

    removeUnit(unitId) {
        this.units = this.units.filter(u => u.id !== unitId);
        this.marches = this.marches.filter(m => m.id !== unitId);
    },

    // ============================================================
    // RENDERING
    // ============================================================
    render(ctx, cam) {
        if (!this.units.length) return;

        for (const unit of this.units) {
            if (unit.phase === "completed") continue;

            const sprite = this.sprites[unit.type];
            if (!sprite || !sprite.complete) continue;

            const screenX = (unit.x - cam.x) * cam.zoom + ctx.canvas.width / 2;
            const screenY = (unit.y - cam.y) * cam.zoom + ctx.canvas.height / 2;

            const size = 240;
            const half = (size * cam.zoom) / 2;

            ctx.save();

            if (unit.facingLeft) {
                ctx.translate(screenX, screenY);
                ctx.scale(-1, 1);
                ctx.drawImage(sprite, -half, -half, size * cam.zoom, size * cam.zoom);
            } else {
                ctx.drawImage(sprite, screenX - half, screenY - half, size * cam.zoom, size * cam.zoom);
            }

            ctx.restore();
        }
    }
};

window.MapUnits = MapUnits;
