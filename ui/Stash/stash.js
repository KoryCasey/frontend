// ============================================================
// SHADOWSKINGS — STASH SYSTEM (SAFE PATCH VERSION)
// ============================================================

console.log("[StashSystem] Loaded (SAFE PATCH VERSION)");

const StashSystem = {

    stashes: [],
    maxStashes: 300,
    initialized: false,

    goldImg: null,
    manaImg: null,

    respawnDelayMs: 10 * 60 * 1000, // 10 minutes

    init() {
        console.log("[StashSystem] Initializing…");

        this.patchInputHandler();

        if (this.initialized) {
            console.log("[StashSystem] Already initialized — skipping stash spawn.");
            return;
        }

        this.goldImg = new Image();
        this.goldImg.src = "assets/sprites/mapunits/gold_stash.png";

        this.manaImg = new Image();
        this.manaImg.src = "assets/sprites/mapunits/mana_stash.png";

        this.spawnAllStashes();

        this.initialized = true;
        console.log("[StashSystem] Ready.");
    },

    // ============================================================
    // SAFE INPUT HANDLER PATCH (NO OVERRIDES, NO STACKING)
    // ============================================================
    patchInputHandler() {
        if (!window.inputHandler) {
            console.warn("[StashSystem] Cannot patch inputHandler — not present yet.");
            return;
        }

        const ih = inputHandler;

        // ⭐ Prevent ALL double-patching forever
        if (ih.__stashPatched) {
            console.log("[StashSystem] inputHandler already patched.");
            return;
        }

        // -----------------------------
        // PATCH CLICK (stash selection only)
        // -----------------------------
        const originalClick = ih.onClick?.bind(ih) || function () {};

        ih.onClick = function (evt) {
            // Run original click logic first
            const result = originalClick(evt);

            // ⭐ DO NOT override player marker logic
            // ⭐ DO NOT close overlay here
            // Stash selection is handled by StashSystem.getStashAt()

            return result;
        };

        // -----------------------------
        // PATCH DOUBLE-CLICK SAFELY
        // -----------------------------
        const originalDbl = ih.onDoubleClick?.bind(ih) || function () {};

        ih.onDoubleClick = function (evt) {
            // ⭐ Let the real double-click logic run untouched
            return originalDbl(evt);
        };

        ih.__stashPatched = true;
        console.log("[StashSystem] Input handler patched (stash-safe, no overrides)");
    },

    // ============================================================
    // STASH SPAWN LOGIC (UNCHANGED)
    // ============================================================
    spawnAllStashes() {
        const W = worldMapState.worldWidth;
        const H = worldMapState.worldHeight;

        if (!W || !H) {
            console.error("[StashSystem] ERROR: worldWidth/worldHeight missing!");
            return;
        }

        for (let i = 0; i < this.maxStashes; i++) {
            this.stashes.push(this.createStash());
        }
    },

    createStash() {
        const W = worldMapState.worldWidth;
        const H = worldMapState.worldHeight;

        while (true) {
            const x = (Math.random() * W) - W / 2;
            const y = (Math.random() * H) - H / 2;

            const biome = tileSystem.getBiomeAt(x, y);
            if (biome && biome !== "water") {
                return {
                    id: crypto.randomUUID(),
                    x,
                    y,
                    type: Math.random() < 0.5 ? "gold" : "mana",
                    respawnAt: null,

                    onClick() {
                        console.log("[StashSystem] onClick:", this.id);

                        // ⭐ HARD-LOCK the selection shape used by MapUnits
                        mapSelection.current = {
                            kind: "seat",
                            seatId: this.id,
                            worldX: this.x,
                            worldY: this.y,
                            isStash: true
                        };

                        if (window.MapActionBar) {
                            MapActionBar.setSelection(mapSelection.current);
                        }
                    }
                };
            }
        }
    },

    getById(id) {
        return this.stashes.find(s => s.id === id);
    },

    getStashAt(worldX, worldY) {
        const cam = worldMapState.camera;
        const canvas = inputHandler.canvas;

        const clickScreenX = (worldX - cam.x) * cam.zoom + canvas.width / 2;
        const clickScreenY = (worldY - cam.y) * cam.zoom + canvas.height / 2;

        for (const s of this.stashes) {
            if (s.respawnAt) continue;

            const stashScreenX = (s.x - cam.x) * cam.zoom + canvas.width / 2;
            const stashScreenY = (s.y - cam.y) * cam.zoom + canvas.height / 2;

            const dx = clickScreenX - stashScreenX;
            const dy = clickScreenY - stashScreenY;

            if (dx * dx + dy * dy < 50 * 50) {
                return s;
            }
        }

        return null;
    },

    removeAndRespawn(id) {
        const stash = this.getById(id);
        if (!stash) return;

        console.log("[StashSystem] removeAndRespawn:", id);

        stash.respawnAt = Date.now() + this.respawnDelayMs;

        stash.x = 9999999;
        stash.y = 9999999;
    },

    checkRespawns() {
        const now = Date.now();
        const W = worldMapState.worldWidth;
        const H = worldMapState.worldHeight;

        for (const s of this.stashes) {
            if (s.respawnAt && now >= s.respawnAt) {

                while (true) {
                    const x = (Math.random() * W) - W / 2;
                    const y = (Math.random() * H) - H / 2;

                    const biome = tileSystem.getBiomeAt(x, y);
                    if (biome && biome !== "water") {
                        s.x = x;
                        s.y = y;
                        s.respawnAt = null;
                        break;
                    }
                }
            }
        }
    }
};

window.StashSystem = StashSystem;
