// =======================================================
// SHADOWSKINGS — REPORT ENGINE (CORE, CLEAN UPDATED VERSION)
// Centralized mission report creation + persistence
// =======================================================

console.log("[ReportEngine] Loaded");

const ReportEngine = (function () {

    // Global buffer (shared with ReportsPanel)
    window.ReportBuffer = window.ReportBuffer || [];

    // ---------------------------------------------------
    // CREATE A NEW REPORT
    // ---------------------------------------------------
    function createReport(category, type, data = {}) {

        const report = {
            id: Date.now() + "_" + Math.floor(Math.random() * 999999),
            category: category || "unknown",
            type: type || "unknown",

            origin: data.origin || null,
            target: data.target || null,
            selection: data.selection || null,
            payload: data.payload || null,

            createdAt: Date.now()
        };

        window.ReportBuffer.push(report);

        console.log("[ReportEngine] Report created:", report);

        // Persist + notify
        saveReports(window.ReportBuffer);
        GameEngine.notifyPlayerUpdated();   // ⭐ NEW

        return report;
    }

    // ---------------------------------------------------
    // SAVE REPORTS (optional persistence)
    // ---------------------------------------------------
    function saveReports(list) {
        try {
            localStorage.setItem("SK_reports", JSON.stringify(list));
            GameEngine.notifyPlayerUpdated();   // ⭐ NEW
        } catch (err) {
            console.warn("[ReportEngine] Failed to save reports:", err);
        }
    }

    // ---------------------------------------------------
    // LOAD REPORTS (optional persistence)
    // ---------------------------------------------------
    function loadReports() {
        try {
            const raw = localStorage.getItem("SK_reports");
            if (!raw) return [];

            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                window.ReportBuffer = parsed;
                GameEngine.notifyPlayerUpdated();   // ⭐ NEW
                return parsed;
            }
        } catch (err) {
            console.warn("[ReportEngine] Failed to load reports:", err);
        }
        return [];
    }

    // ---------------------------------------------------
    // CLEAR REPORTS
    // ---------------------------------------------------
    function clearReports() {
        window.ReportBuffer = [];
        saveReports([]);
        GameEngine.notifyPlayerUpdated();   // ⭐ NEW
    }

    return {
        createReport,
        saveReports,
        loadReports,
        clearReports
    };

})();

// ⭐ CRITICAL: EXPOSE GLOBALLY
window.ReportEngine = ReportEngine;
