// ============================================================
// SHADOWSKINGS — COMBAT ENGINE (FINAL CANONICAL VERSION + HERO INTEGRATION)
// Instant Simulation • Troops • Towers • Heroes • Summons
// Fully Integrated with Research + Summon Abilities + Combat Log
// Hero power uses HeroesDashboardEngine / HeroCombatAdapter when available
// ============================================================

const CombatEngine = {

    // ========================================================
    // LOGGING
    // ========================================================
    _log(ctx, msg) {
        if (!ctx.log) ctx.log = [];
        ctx.log.push(msg);
    },

    // ========================================================
    // PUBLIC ENTRY POINT
    // ========================================================
    simulateBattle({ attackerPlayer, defenderPlayer, context = {} }) {
        if (!attackerPlayer || !defenderPlayer) {
            console.warn("CombatEngine.simulateBattle: missing players");
            return this._emptyReport();
        }

        // 1) Research modifiers
        const atkMods = this._buildResearchModifierMap(attackerPlayer);
        const defMods = this._buildResearchModifierMap(defenderPlayer);

        // 2) Build side contexts
        const atkCtx = this._buildSideContext(attackerPlayer, context, "attacker", atkMods);
        const defCtx = this._buildSideContext(defenderPlayer, context, "defender", defMods);

        // 3) Base power
        let attackerPower = this._computeSidePower(atkCtx);
        let defenderPower = this._computeSidePower(defCtx);

        // 4) Summon abilities
        this._applySummonAbilities(atkCtx, defCtx);

        attackerPower += atkCtx.summonAtkBonus || 0;
        defenderPower += defCtx.summonAtkBonus || 0;

        attackerPower *= atkCtx.powerMult || 1;
        defenderPower *= defCtx.powerMult || 1;

        // 5) Outcome
        const outcome = this._resolveOutcome(attackerPower, defenderPower);

        // Log final powers + outcome
        atkCtx.log.push(`Final Attacker Power: ${attackerPower.toFixed(0)}`);
        defCtx.log.push(`Final Defender Power: ${defenderPower.toFixed(0)}`);
        atkCtx.log.push(`Outcome: ${outcome.winner} (${outcome.reason})`);
        defCtx.log.push(`Outcome: ${outcome.winner} (${outcome.reason})`);

        // 6) Casualties
        const casualties = this._computeCasualties(atkCtx, defCtx, outcome);

        // 7) Report
        const report = {
            id: "battle_" + Date.now(),
            timestamp: Date.now(),
            type: context.type || "PVP",
            attacker: {
                id: attackerPlayer.id,
                name: attackerPlayer.name || "Attacker",
                power: Math.round(attackerPower),
                research: atkMods,
                troopsBefore: atkCtx.troops,
                towersBefore: atkCtx.towers,
                summonsBefore: atkCtx.summons,
                heroBefore: atkCtx.hero,
                casualties: casualties.attacker
            },
            defender: {
                id: defenderPlayer.id,
                name: defenderPlayer.name || "Defender",
                power: Math.round(defenderPower),
                research: defMods,
                troopsBefore: defCtx.troops,
                towersBefore: defCtx.towers,
                summonsBefore: defCtx.summons,
                heroBefore: defCtx.hero,
                casualties: casualties.defender
            },
            outcome
        };

        // Combined combat log
        report.log = [
            ...atkCtx.log.map(l => `[ATTACKER] ${l}`),
            ...defCtx.log.map(l => `[DEFENDER] ${l}`)
        ];

        // ========================================================
        // WIRING — EMIT EVENTS
        // ========================================================
        if (typeof EventBus !== "undefined") {
            EventBus.emit("battleResolved", report);

            // UI refresh for both players
            EventBus.emit("playerUpdated", attackerPlayer);
            EventBus.emit("playerUpdated", defenderPlayer);

            // Combat UI refresh
            EventBus.emit("combatUpdated", report);
        }

        return report;
    },

    // ... (rest of your CombatEngine unchanged)
};

// ============================================================
// GLOBAL EXPORT
// ============================================================
window.CombatEngine = CombatEngine;
