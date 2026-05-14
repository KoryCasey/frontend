// =======================================================
// SHADOWSKINGS — COMBAT ENGINE (PVP BACKBONE)
// =======================================================
//
// Responsible for resolving combat between two kingdoms:
// - Attacker vs Defender
// - Uses armyPower, defensePower, structure defense
// - Applies race modifiers (hook points left)
// - Calculates outcome, casualties, loot, raze chance
// - Updates player stats
//
// This is a backbone version: deterministic, readable,
// and ready for future expansion.
//
// =======================================================

const CombatEngine = {

    // Core tuning knobs
    MIN_HIT_CHANCE: 0.15,   // minimum chance to do meaningful damage
    MAX_HIT_CHANCE: 0.95,   // cap so nothing is 100% certain
    BASE_RAZE_CHANCE: 0.10, // base chance to raze on a strong win
    LOOT_GOLD_RATIO: 0.20,  // attacker can steal up to 20% of defender gold
    CASUALTY_RATIO: 0.15,   // % of involved power lost as casualties

    // ---------------------------------------------------
    // PUBLIC ENTRY POINT
    // ---------------------------------------------------
    //
    // attacker: player object (GameEngine.state.player or another kingdom)
    // defender: player object (target kingdom)
    //
    // Returns a combat report object.
    //
    resolveAttack(attacker, defender) {
        if (!attacker || !defender) {
            console.error("CombatEngine.resolveAttack called with invalid players.");
            return null;
        }

        // 1) Gather raw power
        const atkPower = this.getEffectiveAttackPower(attacker);
        const defPower = this.getEffectiveDefensePower(defender);

        // 2) Determine outcome
        const result = this.resolveOutcome(atkPower, defPower);

        // 3) Apply consequences
        const report = this.applyResults(attacker, defender, atkPower, defPower, result);

        // 4) Emit event for UI / reports
        if (typeof EventBus !== "undefined") {
            EventBus.emit("combatResolved", report);
        }

        return report;
    },

    // ---------------------------------------------------
    // POWER CALCULATION
    // ---------------------------------------------------

    getEffectiveAttackPower(player) {
        const res = player.resources || {};
        let power = res.armyPower ?? 0;

        // Hook: race-based attack modifiers
        const raceId = player.race?.id;
        if (raceId) {
            power *= this.getRaceAttackModifier(raceId);
        }

        return Math.max(0, Math.floor(power));
    },

    getEffectiveDefensePower(player) {
        const res = player.resources || {};
        let power = res.defensePower ?? 0;

        // Add structure defense if available
        if (typeof StructureEngine !== "undefined") {
            power += StructureEngine.getDefenseBonus(player);
        }

        // Hook: race-based defense modifiers
        const raceId = player.race?.id;
        if (raceId) {
            power *= this.getRaceDefenseModifier(raceId);
        }

        return Math.max(0, Math.floor(power));
    },

    // Simple race hooks (placeholder, easy to extend)
    getRaceAttackModifier(raceId) {
        // Example: shadowborn slightly better attackers
        if (raceId === "shadowborn") return 1.10;
        return 1.0;
    },

    getRaceDefenseModifier(raceId) {
        // Example: dwarfy/stone races might get more defense later
        return 1.0;
    },

    // ---------------------------------------------------
    // OUTCOME RESOLUTION
    // ---------------------------------------------------

    resolveOutcome(atkPower, defPower) {
        if (atkPower <= 0 && defPower <= 0) {
            return { outcome: "stalemate", hitChance: 0.0, ratio: 1.0 };
        }

        const ratio = atkPower / Math.max(1, defPower);

        // Convert ratio into a "hit chance" curve
        // ratio < 1 → low chance, ratio > 1 → high chance
        let hitChance = ratio / (ratio + 1); // smooth curve
        hitChance = Math.max(this.MIN_HIT_CHANCE, Math.min(this.MAX_HIT_CHANCE, hitChance));

        const roll = Math.random();
        const attackerWins = roll < hitChance;

        let outcome = "stalemate";
        if (attackerWins && ratio >= 1.2) outcome = "crushing_win";
        else if (attackerWins) outcome = "win";
        else if (!attackerWins && ratio <= 0.8) outcome = "crushing_loss";
        else outcome = "loss";

        return {
            outcome,
            hitChance,
            ratio,
            roll
        };
    },

    // ---------------------------------------------------
    // APPLY RESULTS
    // ---------------------------------------------------

    applyResults(attacker, defender, atkPower, defPower, result) {
        const atkStats = attacker.stats || (attacker.stats = {});
        const defStats = defender.stats || (defender.stats = {});
        const atkRes = attacker.resources || (attacker.resources = {});
        const defRes = defender.resources || (defender.resources = {});

        // Initialize stat fields if missing
        atkStats.razes ??= 0;
        atkStats.troopsKilled ??= 0;
        atkStats.defensiveKills ??= 0;

        defStats.razes ??= 0;
        defStats.troopsKilled ??= 0;
        defStats.defensiveKills ??= 0;

        // Casualties based on involved power
        const atkCasualties = Math.floor(atkPower * this.CASUALTY_RATIO);
        const defCasualties = Math.floor(defPower * this.CASUALTY_RATIO);

        // Default: no loot, no raze
        let goldStolen = 0;
        let razed = false;

        if (result.outcome === "win" || result.outcome === "crushing_win") {
            // Loot
            const maxLoot = Math.floor((defRes.gold ?? 0) * this.LOOT_GOLD_RATIO);
            goldStolen = maxLoot > 0 ? this.randomInt(0, maxLoot) : 0;

            defRes.gold = Math.max(0, (defRes.gold ?? 0) - goldStolen);
            atkRes.gold = (atkRes.gold ?? 0) + goldStolen;

            // Raze chance on strong win
            if (result.outcome === "crushing_win") {
                const razeRoll = Math.random();
                if (razeRoll < this.BASE_RAZE_CHANCE) {
                    razed = true;
                    atkStats.razes += 1;

                    // Simple raze effect: defender loses some acres
                    const lostAcres = Math.max(1, Math.floor((defRes.acres ?? 0) * 0.10));
                    defRes.acres = Math.max(0, (defRes.acres ?? 0) - lostAcres);
                }
            }

            // Kills
            atkStats.troopsKilled += defCasualties;
            defStats.defensiveKills += atkCasualties;
        } else if (result.outcome === "loss" || result.outcome === "crushing_loss") {
            // Defender holds, attacker bleeds more
            const extraAtkCasualties = Math.floor(atkCasualties * 0.5);
            const totalAtkCasualties = atkCasualties + extraAtkCasualties;

            atkStats.troopsKilled += defCasualties;
            defStats.defensiveKills += totalAtkCasualties;
        }

        // You can later wire casualties into troop counts if you track them per unit.
        // For now, we only track kills as stats.

        const report = {
            attacker: {
                name: attacker.name,
                race: attacker.race?.name,
                power: atkPower
            },
            defender: {
                name: defender.name,
                race: defender.race?.name,
                power: defPower
            },
            outcome: result.outcome,
            ratio: result.ratio,
            hitChance: result.hitChance,
            roll: result.roll,
            goldStolen,
            razed,
            casualties: {
                attacker: atkCasualties,
                defender: defCasualties
            },
            timestamp: new Date().toISOString()
        };

        return report;
    },

    // ---------------------------------------------------
    // UTILS
    // ---------------------------------------------------

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
};
