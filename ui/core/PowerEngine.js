// =======================================================
// SHADOWSKINGS — POWER ENGINE (ARMY & DEFENSE)
// =======================================================
//
// Responsible for:
// - Army Power (offensive strength)
// - Defense Power (defensive strength)
//
// Sources:
// - Troops (future: tier-based)
// - Thieves (light offense/defense)
// - Structures (castles, towers, mage towers)
// - Heroes (placeholder hook)
// - Future: race bonuses, research, gear
//
// Called every tick from GameEngine.startTickLoop()
// =======================================================

const PowerEngine = {

    // -----------------------------------------------
    // BASE POWER VALUES
    // -----------------------------------------------

    // Troops (treated as generic for now)
    TROOP_ATTACK: 1.0,
    TROOP_DEFENSE: 1.0,

    // Thieves
    THIEF_ATTACK: 0.5,
    THIEF_DEFENSE: 0.3,

    // Hero power (placeholder)
    HERO_ATTACK_PER_LEVEL: 2.0,
    HERO_DEFENSE_PER_LEVEL: 1.5,

    update(player) {
        if (!player || !player.resources) return;

        const res = player.resources;

        // ===================================================
        // 1. Troop contribution
        // ===================================================

        const troops = res.troops ?? 0;

        let armyPower = troops * this.TROOP_ATTACK;
        let defensePower = troops * this.TROOP_DEFENSE;

        // ===================================================
        // 2. Thief contribution
        // ===================================================

        const thieves = res.thieves ?? 0;

        armyPower += thieves * this.THIEF_ATTACK;
        defensePower += thieves * this.THIEF_DEFENSE;

        // ===================================================
        // 3. Structure contribution (via StructureEngine)
        // ===================================================

        if (typeof StructureEngine !== "undefined") {
            const structureDefense = StructureEngine.getDefenseBonus(player);
            defensePower += structureDefense;
        }

        // ===================================================
        // 4. Hero contribution (placeholder)
        // ===================================================

        const heroPower = this.getHeroPower(player);
        armyPower += heroPower.attack;
        defensePower += heroPower.defense;

        // ===================================================
        // 5. Race / research / gear modifiers (hooks)
        // ===================================================

        const attackMod = 1.0;   // future: race, research, gear
        const defenseMod = 1.0;  // future: race, research, gear

        armyPower *= attackMod;
        defensePower *= defenseMod;

        // ===================================================
        // 6. Store results on resources
        // ===================================================

        res.armyPower = Math.floor(armyPower);
        res.defensePower = Math.floor(defensePower);

        // -----------------------------------------------
        // 7. Emit update event so UI refreshes
        // -----------------------------------------------
        EventBus.emit("playerUpdated");
    },

    // -----------------------------------------------
    // HERO POWER (placeholder implementation)
    // -----------------------------------------------

    getHeroPower(player) {
        if (!Array.isArray(player.heroes)) {
            return { attack: 0, defense: 0 };
        }

        let attack = 0;
        let defense = 0;

        for (const hero of player.heroes) {
            const level = hero.level ?? 1;
            attack += level * this.HERO_ATTACK_PER_LEVEL;
            defense += level * this.HERO_DEFENSE_PER_LEVEL;
        }

        return { attack, defense };
    }
};
