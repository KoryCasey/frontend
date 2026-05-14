// ===============================================
// SHADOWSKINGS — REPORT ENGINE (MAP MISSIONS)
// Centralized helper for mission reports
// ===============================================

console.log("[ReportEngine] Loaded");

const ReportEngine = {
    /**
     * Create a mission report object and push it into a global buffer.
     * Actual persistence to /data/reports/* is handled elsewhere.
     *
     * @param {string} category - "scouting" | "loot" | "sabotage" | "reinforce" | "combat"
     * @param {object} unit - MapUnits mission unit
     * @param {object} payload - mission-specific data (success, rolls, etc.)
     */
    createReport(category, unit, payload) {
        const report = {
            id: unit.id,
            category,
            type: unit.type,
            createdAt: Date.now(),
            origin: {
                x: unit.originX,
                y: unit.originY
            },
            target: {
                x: unit.targetX,
                y: unit.targetY
            },
            selection: unit.selectionSnapshot || null,
            payload
        };

        if (!window.ReportBuffer) {
            window.ReportBuffer = [];
        }
        window.ReportBuffer.push(report);

        console.log(`[ReportEngine] Report created (${category}):`, report);

        // NOTE:
        // This is where you can later hook into saveHandlers.js to write:
        //   data/reports/<category>/report_<timestamp>.json
        // without guessing its API here.
    }
};

window.ReportEngine = ReportEngine;
