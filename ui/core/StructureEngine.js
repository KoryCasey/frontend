// =======================================================
// SHADOWSKINGS — STRUCTURE ENGINE (CASTLES / TOWERS)
// =======================================================
//
// Structures:
//   🏰 Castles → Heavy physical defense
//   🗼 Towers  → Magical defense + mana support
//
// Future‑proofed for:
// - Tower mana regen
// - Tower mage power scaling
// - Tower upgrades
//
// =======================================================

const StructureEngine = {

    // Acres → Structure ratios
    ACRES_PER_CASTLE: 100,
    ACRES_PER_TOWER: 75,

    // Defense bonuses
    CASTLE_DEFENSE: 150,
    TOWER_DEFENSE: 40,   // slightly higher since it's magical

    // Mana bonus (future mage infrastructure)
    TOWER_MANA: 5,       // mana/hour per tower

    update(player) {
        if (!player || !player.resources) return;

        const acres = player.resources.acres ?? 0;

        // -----------------------------------------------
        // 1. Calculate structure counts
        // -----------------------------------------------
        const castleCount = Math.floor(acres / this.ACRES_PER_CASTLE);
        const towerCount = Math.floor(acres / this.ACRES_PER_TOWER);

        // -----------------------------------------------
        // 2. Initialize structure data if missing
        // -----------------------------------------------
        if (!player.structures) {
            player.structures = {
                castles: { count: castleCount, levels: [] },
                towers: { count: towerCount, levels: [] }
            };
        }

        this.syncLevels(player.structures.castles, castleCount);
        this.syncLevels(player.structures.towers, towerCount);

        // -----------------------------------------------
        // 3. Store counts for UI + other engines
        // -----------------------------------------------
        player.structures.castles.count = castleCount;
        player.structures.towers.count = towerCount;

        // -----------------------------------------------
        // 4. Emit update event so UI refreshes
        // -----------------------------------------------
        EventBus.emit("playerUpdated");
    },

    // Ensures levels array matches count
    syncLevels(structure, count) {
        if (!structure.levels) structure.levels = [];

        while (structure.levels.length < count) {
            structure.levels.push(0); // default level 0
        }
        while (structure.levels.length > count) {
            structure.levels.pop();
        }
    },

    // -----------------------------------------------
    // DEFENSE BONUS
    // -----------------------------------------------

    getDefenseBonus(player) {
        if (!player.structures) return 0;

        const c = player.structures.castles.count;
        const t = player.structures.towers.count;

        return (
            c * this.CASTLE_DEFENSE +
            t * this.TOWER_DEFENSE
        );
    },

    // -----------------------------------------------
    // MANA BONUS (Towers act as mage infrastructure)
    // -----------------------------------------------

    getManaBonus(player) {
        if (!player.structures) return 0;

        const t = player.structures.towers.count;
        return t * this.TOWER_MANA;
    }
};
