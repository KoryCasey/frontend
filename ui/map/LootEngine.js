// ===============================================
// SHADOWSKINGS — LOOT ENGINE (WORLD MAP)
// Handles thief / loot mission resolution
// ===============================================

console.log("[LootEngine] Loaded");

const LootEngine = {

    /**
     * Resolve a world loot mission.
     * @param {object} unit - MapUnits mission unit
     */
    resolveWorldLoot(unit) {
        console.log("[LootEngine] Resolving loot mission for unit:", unit);

        const missionData = unit.missionData || {};
        const thieves = missionData.troopCount || 1;
        const researchBonus = missionData.researchBonus || 0;
        const enemyGuards = missionData.enemyGuards || 0;
        const vaultLevel = missionData.vaultLevel || 0;
        const enemyGold = missionData.enemyGold || 0;

        // -------------------------------------------------------
        // SUCCESS CHANCE
        // -------------------------------------------------------
        let chance =
            30 + (thieves * 5) + researchBonus - enemyGuards - vaultLevel;

        chance = Math.max(5, Math.min(95, chance));

        const roll = Math.random() * 100;
        const success = roll <= chance;

        // -------------------------------------------------------
        // LOOT AMOUNT
        // -------------------------------------------------------
        let lootAmount = 0;
        if (success) {
            const efficiency = 0.05 + (thieves * 0.01) + (researchBonus * 0.002);
            lootAmount = Math.floor(enemyGold * Math.min(0.8, efficiency));
        }

        const payload = {
            missionType: "loot",
            thieves,
            researchBonus,
            enemyGuards,
            vaultLevel,
            enemyGold,
            chance,
            roll,
            success,
            lootAmount
        };

        // -------------------------------------------------------
        // APPLY LOOT TO PLAYER
        // -------------------------------------------------------
        if (success && GameEngine?.state?.player) {
            GameEngine.state.player.gold += lootAmount;
            GameEngine.notifyPlayerUpdated();   // ⭐ UI refresh
        }

        // -------------------------------------------------------
        // REPORT CREATION
        // -------------------------------------------------------
        if (window.ReportEngine) {
            ReportEngine.createReport("loot", "loot_shadowmere", {
                origin: unit.origin || { x: unit.x, y: unit.y },
                target: unit.target || { x: unit.targetX, y: unit.targetY },
                selection: unit.selection || null,
                payload
            });
        } else {
            console.warn("[LootEngine] ReportEngine not found");
        }

        console.log("[LootEngine] Result:", payload);
        return payload;
    }
};

window.LootEngine = LootEngine;
