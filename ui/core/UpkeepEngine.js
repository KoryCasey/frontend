// =======================================================
// SHADOWSKINGS — UPKEEP ENGINE (BACKBONE VERSION)
// =======================================================
//
// Responsible for:
// - Troop upkeep (tier-based)
// - Thief upkeep
// - Hero upkeep
// - Building upkeep (placeholder)
// - Total upkeep per hour
//
// Called every tick from GameEngine.startTickLoop()
// ProductionEngine uses res.upkeep to compute net income.
// =======================================================

const UpkeepEngine = {

    // -----------------------------------------------
    // BASE UPKEEP VALUES (per unit per hour)
    // -----------------------------------------------
    TIER1_UPKEEP: 0.01,
    TIER2_UPKEEP: 0.05,
    TIER3_UPKEEP: 0.15,
    TIER4_UPKEEP: 0.50,

    THIEF_UPKEEP: 0.10,
    HERO_UPKEEP: 5.0,

    BUILDING_UPKEEP: 0, // placeholder for future

    update(player) {
        if (!player || !player.resources) return;

        const res = player.resources;

        // ===================================================
        // 1. Troop upkeep (tier-based)
        // ===================================================

        const troops = res.troops ?? 0;

        // TEMPORARY: treat all troops as Tier 1
        const troopUpkeep = troops * this.TIER1_UPKEEP;

        // ===================================================
        // 2. Thief upkeep
        // ===================================================

        const thieves = res.thieves ?? 0;
        const thiefUpkeep = thieves * this.THIEF_UPKEEP;

        // ===================================================
        // 3. Hero upkeep
        // ===================================================

        const heroes = Array.isArray(player.heroes)
            ? player.heroes.length
            : 0;

        const heroUpkeep = heroes * this.HERO_UPKEEP;

        // ===================================================
        // 4. Building upkeep (future)
        // ===================================================

        const buildingUpkeep =
            (player.buildingLevels ?? 0) * this.BUILDING_UPKEEP;

        // ===================================================
        // 5. Total upkeep per hour
        // ===================================================

        const totalUpkeep =
            troopUpkeep +
            thiefUpkeep +
            heroUpkeep +
            buildingUpkeep;

        // Store for ProductionEngine
        res.upkeep = Math.round(totalUpkeep * 100) / 100;

        // -----------------------------------------------
        // 6. Emit update event so UI refreshes
        // -----------------------------------------------
        EventBus.emit("playerUpdated");
    }
};
