// ============================================================
// SHADOWSKINGS — TACTICAL COMBAT MANAGER
// Shadowmere Theme — Handles troop loading, caching, and state
// ============================================================

const TacticalCombatManager = {
    raceKey: null,
    raceTroops: null,
    player: null,

    // ------------------------------------------------------------
    // Initialize manager
    // ------------------------------------------------------------
    init() {
        this.player = GameEngine.state.player;
        if (!this.player) return;

        this.raceKey = (typeof this.player.race === "string"
            ? this.player.race
            : this.player.race?.id || this.player.race?.key || ""
        ).toLowerCase();

        this._loadRaceTroops();
    },

    // ------------------------------------------------------------
    // Load race troop templates (cached globally)
    // ------------------------------------------------------------
    _loadRaceTroops() {
        const races = GameEngine.state.data?.races;
        if (!races) return;

        if (!window._SK_GENERATED_TROOPS) {
            window._SK_GENERATED_TROOPS = RaceTroopGenerator.init(races);
        }

        this.raceTroops = window._SK_GENERATED_TROOPS[this.raceKey] || null;
    },

    // ------------------------------------------------------------
    // Get troop by ID
    // ------------------------------------------------------------
    getTroop(troopId) {
        if (!this.raceTroops) return null;
        return this.raceTroops[troopId] || null;
    },

    // ------------------------------------------------------------
    // Get all troops for the player's race
    // ------------------------------------------------------------
    getAllTroops() {
        return this.raceTroops || {};
    },

    // ------------------------------------------------------------
    // Get owned count
    // ------------------------------------------------------------
    getOwnedCount(troopId) {
        return GameEngine.state.army?.[troopId] || 0;
    },

    // ------------------------------------------------------------
    // Add troop to army
    // ------------------------------------------------------------
    addTroop(troopId, amount = 1) {
        if (!GameEngine.state.army[troopId]) {
            GameEngine.state.army[troopId] = 0;
        }
        GameEngine.state.army[troopId] += amount;
    },

    // ------------------------------------------------------------
    // Remove troop from army
    // ------------------------------------------------------------
    removeTroop(troopId, amount = 1) {
        if (!GameEngine.state.army[troopId]) return;
        GameEngine.state.army[troopId] -= amount;
        if (GameEngine.state.army[troopId] < 0) {
            GameEngine.state.army[troopId] = 0;
        }
    },

    // ------------------------------------------------------------
    // Spend resources
    // ------------------------------------------------------------
    spendResources(gold, mana) {
        const player = GameEngine.state.player;
        if (!player) return false;

        if (player.gold < gold || player.mana < mana) {
            return false;
        }

        player.gold -= gold;
        player.mana -= mana;
        return true;
    },

    // ------------------------------------------------------------
    // Check if player can afford a troop
    // ------------------------------------------------------------
    canAfford(troopId) {
        const troop = this.getTroop(troopId);
        if (!troop) return false;

        const cost = troop.trainCost;
        const player = GameEngine.state.player;

        return player.gold >= cost.gold && player.mana >= cost.mana;
    }
};

window.TacticalCombatManager = TacticalCombatManager;
