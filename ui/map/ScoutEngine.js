// ===============================================
// SHADOWSKINGS — SCOUT ENGINE (WORLD MAP)
// Handles scout mission resolution
// ===============================================

console.log("[ScoutEngine] Loaded");

const ScoutEngine = {
    /**
     * Resolve a world scout mission.
     * @param {object} unit - MapUnits mission unit
     */
    resolveWorldScout(unit) {
        console.log("[ScoutEngine] Resolving scout mission for unit:", unit);

        const missionData = unit.missionData || {};
        const scouts = missionData.troopCount || 1;
        const researchBonus = missionData.researchBonus || 0; // e.g. 0–30
        const enemyWatch = missionData.enemyWatch || 0;       // e.g. 0–30
        const distancePenalty = missionData.distancePenalty || 0;

        // Base Stronghold-style formula
        let chance =
            40 + (scouts * 8) + researchBonus - enemyWatch - distancePenalty;

        // Clamp 5–95%
        chance = Math.max(5, Math.min(95, chance));

        const roll = Math.random() * 100;
        const success = roll <= chance;

        const payload = {
            missionType: "scout",
            scouts,
            researchBonus,
            enemyWatch,
            distancePenalty,
            chance,
            roll,
            success
        };

        // ⭐ Correct report creation
        if (window.ReportEngine) {
            ReportEngine.createReport("scouting", "scout_shadowmere", {
                origin: unit.origin || { x: unit.x, y: unit.y },
                target: unit.target || { x: unit.targetX, y: unit.targetY },
                selection: unit.selection || null,
                payload
            });
        } else {
            console.warn("[ScoutEngine] ReportEngine not found");
        }

        console.log("[ScoutEngine] Result:", payload);
        return payload;
    }
};

window.ScoutEngine = ScoutEngine;
