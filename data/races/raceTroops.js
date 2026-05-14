/* ============================================================
   SHADOWSKINGS — RACE TROOP GENERATOR
   Auto-generates Tier 1–4 + Mythic troops for every race
   based on race identity, abilities, and passive traits.
   ============================================================ */

window.RaceTroopGenerator = {

    init(raceDetails) {
        this.raceDetails = raceDetails;
        this.generated = {};

        Object.keys(raceDetails).forEach(raceKey => {
            const race = raceDetails[raceKey];
            this.generated[raceKey] = this.generateTroopsForRace(raceKey, race);
        });

        return this.generated;
    },

    /* ------------------------------------------------------------
       Generate troops for a single race
       ------------------------------------------------------------ */
    generateTroopsForRace(raceKey, race) {

        const theme = race.identity.toLowerCase();

        const profile = this.inferProfile(theme, race.specialAbilities, race.passiveTraits);

        return {
            tier1: this.makeTroop(raceKey, profile, 1),
            tier2: this.makeTroop(raceKey, profile, 2),
            tier3: this.makeTroop(raceKey, profile, 3),
            tier4: this.makeTroop(raceKey, profile, 4),
            mythic: this.makeTroop(raceKey, profile, 5)
        };
    },

    /* ------------------------------------------------------------
       Infer stat skew + archetype from race identity
       ------------------------------------------------------------ */
    inferProfile(theme, abilities, traits) {

        const profile = {
            attackBias: 1,
            defenseBias: 1,
            speedBias: 1,
            magicBias: 1,
            naming: "Warrior",
            element: null
        };

        if (theme.includes("fire") || traits.includes("Fire Affinity")) {
            profile.attackBias += 1.2;
            profile.naming = "Flame";
            profile.element = "fire";
        }

        if (theme.includes("ice") || traits.includes("Cold Affinity")) {
            profile.defenseBias += 1.3;
            profile.naming = "Frost";
            profile.element = "frost";
        }

        if (theme.includes("shadow") || traits.includes("Shadow Affinity")) {
            profile.speedBias += 1.3;
            profile.attackBias += 1.1;
            profile.naming = "Shadow";
            profile.element = "shadow";
        }

        if (theme.includes("holy") || theme.includes("radiant")) {
            profile.defenseBias += 1.2;
            profile.magicBias += 1.2;
            profile.naming = "Light";
            profile.element = "holy";
        }

        if (theme.includes("magic") || traits.includes("Arcane Affinity")) {
            profile.magicBias += 1.4;
            profile.naming = "Arcane";
            profile.element = "arcane";
        }

        if (theme.includes("beast") || traits.includes("Beast Instinct")) {
            profile.attackBias += 1.3;
            profile.speedBias += 1.2;
            profile.naming = "Beast";
            profile.element = "nature";
        }

        if (theme.includes("mechanical") || traits.includes("Metal Affinity")) {
            profile.defenseBias += 1.4;
            profile.naming = "Iron";
            profile.element = "metal";
        }

        if (theme.includes("undead") || traits.includes("Undead")) {
            profile.defenseBias += 1.5;
            profile.speedBias -= 0.5;
            profile.naming = "Bone";
            profile.element = "death";
        }

        return profile;
    },

    /* ------------------------------------------------------------
       Create a troop definition for a tier
       ------------------------------------------------------------ */
    makeTroop(raceKey, profile, tier) {

        const tierNames = {
            1: "Initiate",
            2: "Adept",
            3: "Elite",
            4: "Champion",
            5: "Mythic"
        };

        const name = `${profile.naming} ${tierNames[tier]}`;

        const base = 5 + tier * 4;

        const stats = {
            attack: Math.round(base * profile.attackBias),
            defense: Math.round(base * profile.defenseBias),
            speed: Math.round(2 + tier * 0.5 * profile.speedBias),
            morale: Math.round(5 + tier * 2),
            magicPower: Math.round((tier - 1) * 3 * profile.magicBias)
        };

        const cost = {
            gold: 50 * tier * profile.attackBias,
            mana: Math.max(0, Math.round((tier - 1) * 10 * profile.magicBias))
        };

        return {
            name,
            tier,
            category: this.getCategory(profile, tier),
            baseStats: stats,
            trainCost: cost,
            requiresResearch: tier > 1 ? `${raceKey}_tier${tier}_training` : null,
            element: profile.element
        };
    },

    /* ------------------------------------------------------------
       Determine troop category by theme + tier
       ------------------------------------------------------------ */
    getCategory(profile, tier) {

        if (profile.element === "fire") return tier < 3 ? "infantry" : "caster";
        if (profile.element === "frost") return tier < 3 ? "guardian" : "caster";
        if (profile.element === "shadow") return tier < 3 ? "assassin" : "caster";
        if (profile.element === "holy") return tier < 3 ? "infantry" : "cleric";
        if (profile.element === "arcane") return tier < 3 ? "infantry" : "mage";
        if (profile.element === "nature") return tier < 3 ? "hunter" : "shifter";
        if (profile.element === "metal") return tier < 3 ? "infantry" : "siege";
        if (profile.element === "death") return tier < 3 ? "undead" : "necromancer";

        return "infantry";
    }
};
