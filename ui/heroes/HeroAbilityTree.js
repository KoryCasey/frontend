// ======================================================================
// SHADOWSKINGS — HERO ABILITY TREE SYSTEM (FINAL CLEAN VERSION)
// Tiered Unlocks • Level Gating • Active + Passive Integration
// Works with:
//  - HeroAbilities.js
//  - HeroesDashboardEngine.js
//  - HeroCombatAdapter.js
// ======================================================================

window.HeroAbilityTree = {

    // ================================================================
    // ABILITY TREE DEFINITIONS
    // ================================================================
    trees: {

        // ------------------------------------------------------------
        // SHADOWMERE PATH — Default Example Tree
        // ------------------------------------------------------------
        "shadowmere_path": {
            id: "shadowmere_path",
            name: "Path of the Shadowmere",
            description: "A dark path of precision, void magic, and lethal strikes.",

            tiers: [
                // ----------------------------------------------------
                // TIER 1 — Basic Skills
                // ----------------------------------------------------
                {
                    requiredLevel: 1,
                    abilities: [
                        {
                            id: "shadow_strike",
                            type: "active",
                            unlockCost: 1,
                            description: "Unlocks Shadow Strike (180% attack damage)."
                        },
                        {
                            id: "blade_mastery",
                            type: "passive",
                            unlockCost: 1,
                            description: "Unlocks Blade Mastery (+12% attack)."
                        }
                    ]
                },

                // ----------------------------------------------------
                // TIER 2 — Intermediate Skills
                // ----------------------------------------------------
                {
                    requiredLevel: 5,
                    abilities: [
                        {
                            id: "void_barrier",
                            type: "active",
                            unlockCost: 2,
                            description: "Unlocks Void Barrier (40% damage reduction)."
                        },
                        {
                            id: "iron_skin",
                            type: "passive",
                            unlockCost: 2,
                            description: "Unlocks Iron Skin (+15% defense)."
                        }
                    ]
                },

                // ----------------------------------------------------
                // TIER 3 — Advanced Skills
                // ----------------------------------------------------
                {
                    requiredLevel: 10,
                    abilities: [
                        {
                            id: "shadow_overload",
                            type: "active",
                            unlockCost: 3,
                            description: "A devastating void blast dealing 300% attack damage."
                        },
                        {
                            id: "void_resonance",
                            type: "passive",
                            unlockCost: 3,
                            description: "Increases all ability damage by 20%."
                        }
                    ]
                }
            ]
        }
    },

    // ================================================================
    // GET HERO TREE
    // ================================================================
    getTree(treeId) {
        return this.trees[treeId] || null;
    },

    // ================================================================
    // GET UNLOCKABLE ABILITIES FOR HERO
    // ================================================================
    getUnlockableAbilities(hero) {
        const tree = this.getTree(hero.abilityTree);
        if (!tree) return [];

        const unlocked = hero.unlockedAbilities || [];
        const unlockable = [];

        tree.tiers.forEach(tier => {
            if (hero.level < tier.requiredLevel) return;

            tier.abilities.forEach(ability => {
                if (!unlocked.includes(ability.id)) {
                    unlockable.push(ability);
                }
            });
        });

        return unlockable;
    },

    // ================================================================
    // UNLOCK ABILITY
    // ================================================================
    unlockAbility(hero, abilityId) {
        const tree = this.getTree(hero.abilityTree);
        if (!tree) return false;

        const unlocked = hero.unlockedAbilities || [];

        // Already unlocked?
        if (unlocked.includes(abilityId)) return false;

        // Find ability in tree
        let abilityDef = null;
        let tierDef = null;

        for (const tier of tree.tiers) {
            for (const ab of tier.abilities) {
                if (ab.id === abilityId) {
                    abilityDef = ab;
                    tierDef = tier;
                    break;
                }
            }
        }

        if (!abilityDef) return false;

        // Check level requirement
        if (hero.level < tierDef.requiredLevel) return false;

        // Unlock ability
        unlocked.push(abilityId);
        hero.unlockedAbilities = unlocked;

        // Add to hero's active ability list
        if (!hero.abilities) hero.abilities = [];
        hero.abilities.push(abilityId);

        return true;
    },

    // ================================================================
    // APPLY PASSIVES TO HERO SNAPSHOT
    // ================================================================
    applyPassivesToSnapshot(heroSnapshot) {
        const abilities = heroSnapshot.abilities || [];

        abilities.forEach(id => {
            const ability = HeroAbilities.abilities[id];
            if (!ability) return;
            if (ability.type !== "passive") return;

            ability.apply(heroSnapshot);
        });
    }
};
