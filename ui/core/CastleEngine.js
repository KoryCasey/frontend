// ======================================================================
// SHADOWSKINGS — CASTLE ENGINE (FULL CLEAN UPDATED VERSION)
// ======================================================================

console.log("[CastleEngine] Loaded");

const CastleEngine = {
    buildings: [],
    queue: [],

    // ============================================================
    // INITIALIZATION
    // ============================================================
    async init() {
        console.log("[CastleEngine] Initializing...");

        let data = null;

        try {
            const res = await fetch("data/keep/player.keep.castle.json");
            if (res.ok) {
                data = await res.json();
            } else {
                console.error("[CastleEngine] HTTP error loading player.keep.castle.json:", res.status);
            }
        } catch (e) {
            console.error("[CastleEngine] FATAL: Error loading player.keep.castle.json", e);
        }

        if (!data) {
            console.error("[CastleEngine] Could not load castle data from player.keep.castle.json.");
            return;
        }

        this.buildings = data.buildings || [];
        this.queue = data.queue || [];

        console.log("[CastleEngine] Ready. Buildings:", this.buildings.length);
    },

    // ============================================================
    // GETTERS
    // ============================================================
    getBuildings() {
        return this.buildings;
    },

    getQueue() {
        return this.queue;
    },

    // ============================================================
    // FULL CASTLE STATS SYSTEM
    // ============================================================
    getStats() {
        const stats = {
            defense: 0,
            rangedDefense: 0,
            meleeDefense: 0,
            gateDefense: 0,
            gateDurability: 0,
            siegeDefense: 0,
            scoutDetection: 0,
            rangedAttack: 0,
            goldProtection: 0,
            trainingSpeed: 0,
            defenseCoordination: 0
        };

        this.buildings.forEach(b => {
            const L = b.level;

            switch (b.id) {
                case "guard_tower":
                    stats.defense += L * 2;
                    stats.scoutDetection += L * 1;
                    break;
                case "vault":
                    stats.goldProtection += L * 5;
                    break;
                case "barracks":
                    stats.trainingSpeed += L * 3;
                    break;
                case "walls":
                    stats.defense += L * 4;
                    break;
                case "watch_post":
                    stats.scoutDetection += L * 3;
                    break;

                case "ballista_towers":
                    stats.rangedDefense += L * 6;
                    break;
                case "boiling_oil_pots":
                    stats.meleeDefense += L * 4;
                    break;
                case "murder_holes":
                    stats.gateDefense += L * 3;
                    break;
                case "reinforced_gate":
                    stats.gateDurability += L * 5;
                    break;
                case "archer_perches":
                    stats.rangedAttack += L * 3;
                    break;
                case "scout_tower":
                    stats.scoutDetection += L * 5;
                    break;
                case "training_yard":
                    stats.trainingSpeed += L * 2;
                    break;
                case "war_room":
                    stats.defenseCoordination += L * 2;
                    break;
                case "signal_fires":
                    stats.scoutDetection += L * 3;
                    break;
                case "siege_workshop":
                    stats.siegeDefense += L * 4;
                    break;
            }
        });

        return stats;
    },

    // ============================================================
    // BUILD / QUEUE LOGIC
    // ============================================================
    queueConstruction(id) {
        this.build(id);
    },

    build(id) {
        const b = this.buildings.find(x => x.id === id);
        if (!b) {
            console.warn("[CastleEngine] build() called with unknown id:", id);
            return;
        }

        if (!GameEngine.state || !GameEngine.state.player) {
            console.error("[CastleEngine] GameEngine.state.player not ready.");
            return;
        }

        if (GameEngine.state.player.gold < b.cost) {
            console.warn("[CastleEngine] Not enough gold.");
            return;
        }

        // Deduct gold
        GameEngine.state.player.gold -= b.cost;

        // Add to construction queue
        this.queue.push({
            id: b.id,
            name: b.name,
            targetLevel: b.level + 1,
            endsAt: Date.now() + b.time * 1000
        });

        EventBus.emit("castleUpdated");
        GameEngine.notifyPlayerUpdated();   // ⭐ NEW
        SaveSystem.savePlayer();
    },

    // ============================================================
    // TICK — COMPLETE BUILDINGS
    // ============================================================
    tick() {
        if (this.queue.length === 0) return;

        const now = Date.now();
        let changed = false;

        this.queue = this.queue.filter(item => {
            if (item.endsAt <= now) {
                const b = this.buildings.find(x => x.id === item.id);
                if (b) {
                    b.level = item.targetLevel;
                    changed = true;
                }
                return false;
            }
            return true;
        });

        if (changed) {
            EventBus.emit("castleUpdated");
            GameEngine.notifyPlayerUpdated();   // ⭐ NEW
            SaveSystem.savePlayer();
        }
    }
};

window.CastleEngine = CastleEngine;
