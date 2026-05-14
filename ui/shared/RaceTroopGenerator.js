/* ============================================================
   SHADOWSKINGS — RACE + AGENT TROOP GENERATOR (FINAL FIXED)
   ============================================================ */

window.RaceTroopGenerator = {

    raceDetails: null,
    generated: null,

    init(raceDetails) {
        this.raceDetails = raceDetails;
        this.generated = {};

        // ------------------------------------------------------------
        // 1. Generate all race troops (existing system)
        // ------------------------------------------------------------
        Object.keys(raceDetails).forEach(raceKey => {
            const race = raceDetails[raceKey];

            const normalizedKey = raceKey
                .toLowerCase()
                .replace("race_", "");

            this.generated[normalizedKey] =
                this.generateTroopsForRace(normalizedKey, race);
        });

        // ------------------------------------------------------------
        // 2. Load Thief + Saboteur pseudo-races
        //    *** FIXED: USE WEB PATHS, NOT FILE:///E:/ ***
        // ------------------------------------------------------------
        this.loadAgentRace("thief", "data/races/thief.json");
        this.loadAgentRace("saboteur", "data/races/saboteur.json");

        console.log("RaceTroopGenerator.init: generated keys =", Object.keys(this.generated));
        return this.generated;
    },

    /* ============================================================
       LOAD AGENT PSEUDO-RACE (THIEF / SABOTEUR)
       ============================================================ */
    loadAgentRace(key, path) {
        try {
            const xhr = new XMLHttpRequest();
            xhr.open("GET", path, false); // synchronous load (matches your system)
            xhr.send(null);

            if (xhr.status !== 200) {
                console.warn(`Agent troop file missing or blocked: ${path}`);
                return;
            }

            const data = JSON.parse(xhr.responseText);

            if (!data.tiers) {
                console.warn(`Agent troop file missing tiers: ${path}`);
                return;
            }

            const tiers = {};

            Object.keys(data.tiers).forEach(tierKey => {
                const t = data.tiers[tierKey];

                tiers[`tier${tierKey}`] = {
                    id: `${key}_tier${tierKey}`,
                    name: t.name,
                    tier: parseInt(tierKey),
                    category: data.category || "agent",
                    baseStats: t.baseStats,
                    trainCost: t.trainCost,
                    element: data.element || "shadow",
                    requiresResearch: null
                };
            });

            this.generated[key] = tiers;

        } catch (e) {
            console.error("Failed loading agent race:", key, e);
        }
    },

    /* ============================================================
       GENERATE RACE TROOPS (UNCHANGED)
       ============================================================ */
    generateTroopsForRace(raceKey, race) {
        const theme = (race.identity || "").toLowerCase();
        const abilities = race.specialAbilities || [];
        const traits = race.passiveTraits || [];

        const profile = this.inferProfile(theme, abilities, traits);

        return {
            tier1: this.makeTroop(raceKey, profile, 1),
            tier2: this.makeTroop(raceKey, profile, 2),
            tier3: this.makeTroop(raceKey, profile, 3),
            tier4: this.makeTroop(raceKey, profile, 4),
            mythic: this.makeTroop(raceKey, profile, 5)
        };
    },

    /* ============================================================
       PROFILE INFERENCE (UNCHANGED)
       ============================================================ */
    inferProfile(theme, abilities, traits) {
        const profile = {
            attackBias: 1,
            defenseBias: 1,
            speedBias: 1,
            magicBias: 1,
            naming: "Warrior",
            element: null
        };

        const hasTrait = (t) => traits.includes(t);
        const hasAbility = (a) => abilities.includes(a);

        if (theme.includes("fire") || hasTrait("Fire Affinity") || hasAbility("Flame Surge")) {
            profile.attackBias += 1.2;
            profile.naming = "Flame";
            profile.element = "fire";
        }

        if (theme.includes("ice") || hasTrait("Cold Affinity") || hasAbility("Frozen Aegis")) {
            profile.defenseBias += 1.3;
            profile.naming = "Frost";
            profile.element = "frost";
        }

        if (theme.includes("shadow") || hasTrait("Shadow Affinity") || hasAbility("Veilstep")) {
            profile.speedBias += 1.3;
            profile.attackBias += 1.1;
            profile.naming = "Shadow";
            profile.element = "shadow";
        }

        if (theme.includes("holy") || theme.includes("radiant") || hasTrait("Light Affinity") || hasAbility("Radiant Ward")) {
            profile.defenseBias += 1.2;
            profile.magicBias += 1.2;
            profile.naming = "Light";
            profile.element = "holy";
        }

        if (theme.includes("magic") || hasTrait("Arcane Affinity") || hasAbility("Arcane Surge")) {
            profile.magicBias += 1.4;
            profile.naming = "Arcane";
            profile.element = "arcane";
        }

        if (theme.includes("beast") || hasTrait("Beast Instinct") || hasTrait("Primal Instinct")) {
            profile.attackBias += 1.3;
            profile.speedBias += 1.2;
            profile.naming = "Beast";
            profile.element = "nature";
        }

        if (theme.includes("mechanical") || hasTrait("Metal Affinity") || theme.includes("steel") || theme.includes("construct")) {
            profile.defenseBias += 1.4;
            profile.naming = "Iron";
            profile.element = "metal";
        }

        if (theme.includes("undead") || hasTrait("Undead") || hasAbility("Gravebound")) {
            profile.defenseBias += 1.5;
            profile.speedBias -= 0.5;
            profile.naming = "Bone";
            profile.element = "death";
        }

        return profile;
    },

    /* ============================================================
       CREATE RACE TROOP (UNCHANGED)
       ============================================================ */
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
            gold: Math.round(50 * tier * profile.attackBias),
            mana: Math.max(0, Math.round((tier - 1) * 10 * profile.magicBias))
        };

        return {
            id: `${raceKey.toLowerCase()}_tier${tier}`,
            name,
            tier,
            category: this.getCategory(profile, tier),
            baseStats: stats,
            trainCost: cost,
            requiresResearch: tier > 1 ? `${raceKey.toLowerCase()}_tier${tier}_training` : null,
            element: profile.element || "neutral"
        };
    },

    /* ============================================================
       CATEGORY LOGIC (UNCHANGED)
       ============================================================ */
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
