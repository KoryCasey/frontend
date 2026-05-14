// =======================================================
// SHADOWSKINGS — KINGDOM LEVEL ENGINE
// =======================================================
//
// Kingdom Level is the "Power Rating" of a kingdom.
// It determines:
// - PvP fairness
// - Raze protection
// - Event brackets
// - Prestige scaling
//
// Formula Components:
// - Acres
// - Research Tiers
// - Army Power
// - Defense Power
// - Hero Power
// - Building Levels
// - Structures (castles, towers, mage towers)
//
// Called every tick from GameEngine.startTickLoop()
// =======================================================

const KingdomLevelEngine = {

    // -----------------------------------------------
    // WEIGHTS (tunable backbone values)
    // -----------------------------------------------
    W_ACRES: 0.5,
    W_RESEARCH: 3,
    W_ARMY: 0.02,
    W_DEFENSE: 0.02,
    W_HERO: 0.5,
    W_BUILDINGS: 0.2,

    // Structure weights
    W_CASTLE: 3,
    W_TOWER: 1,
    W_MAGE_TOWER: 2,

    update(player) {
        if (!player || !player.resources) return;

        const res = player.resources;

        // -----------------------------------------------
        // 1. Gather base stats
        // -----------------------------------------------
        const acres = res.acres ?? 0;
        const research = player.researchTiers ?? 0;
        const armyPower = res.armyPower ?? 0;
        const defensePower = res.defensePower ?? 0;
        const heroPower = player.heroPower ?? this.computeHeroPower(player);
        const buildingLevels = player.buildingLevels ?? 0;

        // -----------------------------------------------
        // 2. Structure contribution
        // -----------------------------------------------
        let castleCount = 0;
        let towerCount = 0;
        let mageTowerCount = 0;

        if (player.structures) {
            castleCount = player.structures.castles?.count ?? 0;
            towerCount = player.structures.towers?.count ?? 0;
            mageTowerCount = player.structures.mageTowers?.count ?? 0;
        }

        // -----------------------------------------------
        // 3. Compute weighted contributions
        // -----------------------------------------------
        let level =
            (acres * this.W_ACRES) +
            (research * this.W_RESEARCH) +
            (armyPower * this.W_ARMY) +
            (defensePower * this.W_DEFENSE) +
            (heroPower * this.W_HERO) +
            (buildingLevels * this.W_BUILDINGS) +
            (castleCount * this.W_CASTLE) +
            (towerCount * this.W_TOWER) +
            (mageTowerCount * this.W_MAGE_TOWER);

        // -----------------------------------------------
        // 4. Clamp + finalize
        // -----------------------------------------------
        level = Math.max(1, Math.floor(level));

        player.kingdomLevel = level;

        // -----------------------------------------------
        // 5. Emit update event so UI refreshes
        // -----------------------------------------------
        EventBus.emit("playerUpdated");
    },

    // -----------------------------------------------
    // HERO POWER (fallback if not precomputed)
    // -----------------------------------------------
    computeHeroPower(player) {
        if (!Array.isArray(player.heroes)) return 0;

        let total = 0;

        for (const hero of player.heroes) {
            const level = hero.level ?? 1;
            total += level * 2; // simple backbone value
        }

        return total;
    }
};
