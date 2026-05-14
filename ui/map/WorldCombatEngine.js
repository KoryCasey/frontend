// ===============================================
// SHADOWSKINGS — WORLD COMBAT ENGINE WRAPPER
// Bridges MapUnits world attacks to core CombatEngine
// ===============================================

console.log("[WorldCombatEngine] Loaded");

const WorldCombatEngine = {

    /**
     * Resolve a world attack using the core CombatEngine.
     * @param {object} unit - MapUnits mission unit
     */
    resolveWorldAttack(unit) {
        console.log("[WorldCombatEngine] Resolving world attack for unit:", unit);

        let combatResult = null;

        // -------------------------------------------------------
        // CALL CORE COMBAT ENGINE
        // -------------------------------------------------------
        if (window.CombatEngine && typeof CombatEngine.resolveWorldAttack === "function") {
            combatResult = CombatEngine.resolveWorldAttack(unit);
        } else {
            console.warn("[WorldCombatEngine] CombatEngine.resolveWorldAttack() not found, using stub result");
            combatResult = {
                outcome: "unknown",
                attackerLosses: 0,
                defenderLosses: 0,
                goldReward: 0,
                xpReward: 0
            };
        }

        // -------------------------------------------------------
        // APPLY RESULTS TO PLAYER (if available)
        // -------------------------------------------------------
        if (GameEngine?.state?.player) {
            const player = GameEngine.state.player;

            // Gold reward
            if (combatResult.goldReward) {
                player.gold += combatResult.goldReward;
            }

            // XP reward
            if (combatResult.xpReward) {
                player.xp = (player.xp || 0) + combatResult.xpReward;
            }

            // Troop losses (if your CombatEngine returns them)
            if (combatResult.attackerLosses && player.troops) {
                player.troops = Math.max(0, player.troops - combatResult.attackerLosses);
            }

            // Notify UI
            GameEngine.notifyPlayerUpdated();

            // Save
            SaveSystem.savePlayer();
        }

        const payload = {
            missionType: "attack",
            combatResult
        };

        // -------------------------------------------------------
        // REPORT CREATION
        // -------------------------------------------------------
        if (window.ReportEngine) {
            ReportEngine.createReport("combat", "world_attack_shadowmere", {
                origin: unit.origin || { x: unit.x, y: unit.y },
                target: unit.target || { x: unit.targetX, y: unit.targetY },
                selection: unit.selection || null,
                payload
            });
        } else {
            console.warn("[WorldCombatEngine] ReportEngine not found");
        }

        console.log("[WorldCombatEngine] Result:", payload);
        return payload;
    }
};

window.WorldCombatEngine = WorldCombatEngine;
