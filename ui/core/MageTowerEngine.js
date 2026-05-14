// ======================================================================
// SHADOWSKINGS — MAGE TOWER ENGINE (FULL CLEAN UPDATED VERSION)
// ======================================================================

console.log("[MageTowerEngine] Loaded");

const MageTowerEngine = {
    buildings: [],
    queue: [],

    // ============================================================
    // INITIALIZATION
    // ============================================================
    async init() {
        console.log("[MageTowerEngine] Initializing...");

        let data = null;

        try {
            const res = await fetch("data/keep/player.keep.mageTower.json");
            if (res.ok) {
                data = await res.json();
            } else {
                console.error("[MageTowerEngine] HTTP error loading player.keep.mageTower.json:", res.status);
            }
        } catch (e) {
            console.error("[MageTowerEngine] FATAL: Error loading player.keep.mageTower.json", e);
        }

        if (!data) {
            console.error("[MageTowerEngine] Could not load mage tower data from player.keep.mageTower.json.");
            return;
        }

        this.buildings = data.buildings || [];
        this.queue = data.queue || [];

        console.log("[MageTowerEngine] Ready. Buildings:", this.buildings.length);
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
    // FULL MAGE TOWER STATS SYSTEM
    // ============================================================
    getStats() {
        const stats = {
            manaRegen: 0,
            researchSpeed: 0,
            spellPower: 0,
            scoutDetection: 0,
            enchantingSpeed: 0,
            summoningStrength: 0,
            artifactStability: 0
        };

        this.buildings.forEach(b => {
            const L = b.level;

            switch (b.id) {
                case "mana_well": stats.manaRegen += L * 2; break;
                case "arcane_library": stats.researchSpeed += L * 3; break;
                case "spell_forge": stats.spellPower += L * 2; break;
                case "scrying_pool": stats.scoutDetection += L * 3; break;
                case "astral_observatory": stats.spellPower += L * 4; break;
                case "runic_lab": stats.enchantingSpeed += L * 3; break;
                case "summoning_circle": stats.summoningStrength += L * 2; break;
                case "eldritch_vault": stats.artifactStability += L * 5; break;
                case "crystal_focus": stats.spellPower += L * 3; break;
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
            console.warn("[MageTowerEngine] build() called with unknown id:", id);
            return;
        }

        if (!GameEngine.state || !GameEngine.state.player) {
            console.error("[MageTowerEngine] GameEngine.state.player not ready.");
            return;
        }

        if (GameEngine.state.player.gold < b.cost) {
            console.warn("[MageTowerEngine] Not enough gold.");
            return;
        }

        // Deduct gold
        GameEngine.state.player.gold -= b.cost;

        // Add to queue
        this.queue.push({
            id: b.id,
            name: b.name,
            targetLevel: b.level + 1,
            endsAt: Date.now() + b.time * 1000
        });

        EventBus.emit("mageTowerUpdated");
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
            EventBus.emit("mageTowerUpdated");
            GameEngine.notifyPlayerUpdated();   // ⭐ NEW
            SaveSystem.savePlayer();
        }
    }
};

window.MageTowerEngine = MageTowerEngine;
