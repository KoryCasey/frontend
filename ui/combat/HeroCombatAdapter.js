// ======================================================================
// SHADOWSKINGS — HERO COMBAT ADAPTER (GEAR + NEW STATS VERSION)
// ======================================================================
//
// Provides combat snapshots using HeroesDashboardEngine + GearStatCalculator.
//
// ======================================================================

window.HeroCombatAdapter = {

    // --------------------------------------------------------------
    // RPG SNAPSHOT (Turn-Based Quest / Party Combat)
    // --------------------------------------------------------------
    buildRPG(hero) {
        const stats = HeroesDashboardEngine.getHeroStats(hero.id);

        return {
            id: hero.id,
            name: hero.name,

            attack: stats.attack,
            defense: stats.defense,
            hp: stats.health,
            maxHp: stats.health,
            speed: stats.speed || 10,
            resistance: stats.resistance || 0,
            dodge: stats.dodge || 0,
            block: stats.block || 0,
            crit: stats.crit || 0,

            gear: hero.gear,
            level: hero.level,
            power: HeroesDashboardEngine.computePower(hero.id),

            abilities: hero.abilities || []
        };
    },

    // --------------------------------------------------------------
    // STRATEGIC SNAPSHOT (Map / Future Systems)
    // --------------------------------------------------------------
    buildStrategic(hero) {
        const stats = HeroesDashboardEngine.getHeroStats(hero.id);

        return {
            id: hero.id,
            name: hero.name,

            attack: stats.attack,
            defense: stats.defense,
            health: stats.health,
            speed: stats.speed || 10,
            level: hero.level,

            power: HeroesDashboardEngine.computePower(hero.id),
            gear: hero.gear
        };
    }
};
