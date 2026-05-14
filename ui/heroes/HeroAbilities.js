// ======================================================================
// SHADOWSKINGS — HERO ABILITIES SYSTEM (FOUNDATION LAYER)
// Active Abilities • Passive Traits • Cooldowns • Scaling
// Fully compatible with:
//  - HeroesDashboardEngine
//  - HeroCombatAdapter
//  - questCombatEngine (turn-based)
//  - CombatEngine (strategic)
// ======================================================================

window.HeroAbilities = {

    // ================================================================
    // ABILITY DEFINITIONS (GLOBAL)
    // ================================================================
    abilities: {

        // ------------------------------------------------------------
        // ACTIVE ABILITIES (Turn-Based Quest Combat)
        // ------------------------------------------------------------
        "shadow_strike": {
            id: "shadow_strike",
            name: "Shadow Strike",
            type: "active",
            cooldown: 2,
            description: "A precise strike dealing 180% attack damage.",
            icon: "icons/abilities/shadow_strike.png",

            use(hero, enemy, ctx) {
                const dmg = Math.round(hero.attack * 1.8);
                enemy.hp -= dmg;

                ctx.log.push(`${hero.name} used Shadow Strike for ${dmg} damage!`);
                return dmg;
            }
        },

        "void_barrier": {
            id: "void_barrier",
            name: "Void Barrier",
            type: "active",
            cooldown: 3,
            description: "Reduces incoming damage by 40% for 2 turns.",
            icon: "icons/abilities/void_barrier.png",

            use(hero, enemy, ctx) {
                hero.status.voidBarrier = 2;
                ctx.log.push(`${hero.name} conjured a Void Barrier!`);
            }
        },

        // ------------------------------------------------------------
        // PASSIVE ABILITIES (Always Active)
        // ------------------------------------------------------------
        "blade_mastery": {
            id: "blade_mastery",
            name: "Blade Mastery",
            type: "passive",
            description: "+12% attack permanently.",
            icon: "icons/abilities/blade_mastery.png",

            apply(hero) {
                hero.attack = Math.round(hero.attack * 1.12);
            }
        },

        "iron_skin": {
            id: "iron_skin",
            name: "Iron Skin",
            type: "passive",
            description: "+15% defense permanently.",
            icon: "icons/abilities/iron_skin.png",

            apply(hero) {
                hero.defense = Math.round(hero.defense * 1.15);
            }
        }
    },

    // ================================================================
    // APPLY PASSIVES TO HERO SNAPSHOT
    // ================================================================
    applyPassives(heroSnapshot) {
        const abilities = heroSnapshot.abilities || [];

        abilities.forEach(id => {
            const ability = this.abilities[id];
            if (!ability) return;
            if (ability.type !== "passive") return;

            ability.apply(heroSnapshot);
        });
    },

    // ================================================================
    // TURN-BASED COMBAT: REDUCE COOLDOWNS
    // ================================================================
    tickCooldowns(heroSnapshot) {
        if (!heroSnapshot.cooldowns) heroSnapshot.cooldowns = {};

        for (const key in heroSnapshot.cooldowns) {
            heroSnapshot.cooldowns[key] = Math.max(0, heroSnapshot.cooldowns[key] - 1);
        }
    },

    // ================================================================
    // TURN-BASED COMBAT: USE ACTIVE ABILITY
    // ================================================================
    useAbility(heroSnapshot, abilityId, enemySnapshot, ctx) {
        const ability = this.abilities[abilityId];
        if (!ability || ability.type !== "active") return false;

        if (!heroSnapshot.cooldowns) heroSnapshot.cooldowns = {};

        // On cooldown?
        if (heroSnapshot.cooldowns[abilityId] > 0) {
            ctx.log.push(`${ability.name} is on cooldown.`);
            return false;
        }

        // Use ability
        ability.use(heroSnapshot, enemySnapshot, ctx);

        // Apply cooldown
        heroSnapshot.cooldowns[abilityId] = ability.cooldown;

        return true;
    }
};
