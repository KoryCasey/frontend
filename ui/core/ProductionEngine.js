// =======================================================
// SHADOWSKINGS — PRODUCTION ENGINE (BACKBONE VERSION)
// =======================================================
//
// Responsible for:
// - Gold production
// - Mana regeneration
// - Troop growth
// - Thief growth
// - Net income (after upkeep)
// - Clamping + safety
//
// Called every tick from GameEngine.startTickLoop()
// Tick length assumed to be 60 seconds (1 minute).
// =======================================================

const ProductionEngine = {

    // Tick length in minutes
    TICK_MINUTES: 1,

    // Base per-hour rates (backbone values)
    BASE_GOLD_PER_ACRE: 2,      // gold/hour per acre
    BASE_MANA_REGEN: 10,        // mana/hour
    BASE_TROOP_GROWTH: 5,       // troops/hour
    BASE_THIEF_GROWTH: 2,       // thieves/hour

    update(player) {
        if (!player || !player.resources) return;

        const res = player.resources;

        // -----------------------------------------------
        // 1. Compute base hourly production
        // -----------------------------------------------

        const acres = res.acres ?? 0;

        let goldPerHour = acres * this.BASE_GOLD_PER_ACRE;
        let manaPerHour = this.BASE_MANA_REGEN;
        let troopGrowthPerHour = this.BASE_TROOP_GROWTH;
        let thiefGrowthPerHour = this.BASE_THIEF_GROWTH;

        // -----------------------------------------------
        // 2. Apply modifiers (placeholder hooks)
        // -----------------------------------------------

        const economyMod = 1.0;
        const arcanaMod = 1.0;
        const militaryMod = 1.0;
        const thiefMod = 1.0;

        goldPerHour *= economyMod;
        manaPerHour *= arcanaMod;
        troopGrowthPerHour *= militaryMod;
        thiefGrowthPerHour *= thiefMod;

        // -----------------------------------------------
        // 3. Convert hourly rates to per-tick amounts
        // -----------------------------------------------

        const tickFactor = this.TICK_MINUTES / 60.0;

        const goldGain = goldPerHour * tickFactor;
        const manaGain = manaPerHour * tickFactor;
        const troopGain = troopGrowthPerHour * tickFactor;
        const thiefGain = thiefGrowthPerHour * tickFactor;

        // -----------------------------------------------
        // 4. Apply production to resources
        // -----------------------------------------------

        res.gold = (res.gold ?? 0) + goldGain;
        res.mana = (res.mana ?? 0) + manaGain;
        res.troops = (res.troops ?? 0) + troopGain;
        res.thieves = (res.thieves ?? 0) + thiefGain;

        // -----------------------------------------------
        // 5. Net income (gold) after upkeep
        // -----------------------------------------------

        const upkeepPerHour = res.upkeep ?? 0;
        const netGoldPerHour = goldPerHour - upkeepPerHour;
        const netGoldTick = netGoldPerHour * tickFactor;

        res.income = netGoldPerHour;
        res.gold += netGoldTick;

        // -----------------------------------------------
        // 6. Clamp to sane minimums
        // -----------------------------------------------

        if (res.gold < 0) res.gold = 0;
        if (res.mana < 0) res.mana = 0;
        if (res.troops < 0) res.troops = 0;
        if (res.thieves < 0) res.thieves = 0;

        res.gold = Math.floor(res.gold);
        res.mana = Math.floor(res.mana);
        res.troops = Math.floor(res.troops);
        res.thieves = Math.floor(res.thieves);
        res.income = Math.round(res.income);

        // -----------------------------------------------
        // 7. Emit update event so UI refreshes
        // -----------------------------------------------
        EventBus.emit("playerUpdated");
    }
};
