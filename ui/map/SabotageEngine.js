// ===============================================
// SHADOWSKINGS — SABOTAGE ENGINE (WORLD MAP)
// Handles sabotage mission resolution
// ===============================================

console.log("[SabotageEngine] Loaded");

const SabotageEngine = {
    /**
     * Resolve a world sabotage mission.
     * @param {object} unit - MapUnits mission unit
     */
    resolveWorldSabotage(unit) {
        console.log("[SabotageEngine] Resolving sabotage mission for unit:", unit);

        const missionData = unit.missionData || {};
        const saboteurs = missionData.troopCount || 1;
        const researchBonus = missionData.researchBonus || 0;
        const enemyBuildingLevel = missionData.enemyBuildingLevel || 0;
        const enemyGuards = missionData.enemyGuards || 0;

        let chance =
            25 + (saboteurs * 6) + researchBonus - enemyBuildingLevel - enemyGuards;

        chance = Math.max(5, Math.min(90, chance));

        const roll = Math.random() * 100;
        const success = roll <= chance;

        const damageLevel = success
            ? Math.min(5, 1 + Math.floor(saboteurs / 3))
            : 0;

        const payload = {
            missionType: "sabotage",
            saboteurs,
            researchBonus,
            enemyBuildingLevel,
            enemyGuards,
            chance,
            roll,
            success,
            damageLevel
        };

        // ⭐ Correct report creation
        if (window.ReportEngine) {
            ReportEngine.createReport("sabotage", "sabotage_shadowmere", {
                origin: unit.origin || { x: unit.x, y: unit.y },
                target: unit.target || { x: unit.targetX, y: unit.targetY },
                selection: unit.selection || null,
                payload
            });
        } else {
            console.warn("[SabotageEngine] ReportEngine not found");
        }

        console.log("[SabotageEngine] Result:", payload);
        return payload;
    }
};

window.SabotageEngine = SabotageEngine;
