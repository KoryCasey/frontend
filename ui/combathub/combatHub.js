/* ============================================================
   SHADOWSKINGS — COMBAT HUB CONTROLLER (ISOLATED SYSTEM)
   Handles ONLY the Combat Hub menu.
   Does NOT touch Quest Combat.
   Does NOT touch Tactical Combat logic.
   ============================================================ */

window.CombatHub = {

    panelId: "combatHub",

    init() {
        console.log("CombatHub initialized");

        // --------------------------------------------------------
        // TACTICAL COMBAT
        // --------------------------------------------------------
        const btnTactical = document.getElementById("btn-tactical-combat");
        if (btnTactical) {
            btnTactical.onclick = () => {
                PanelManager.show("tacticalCombatPanel");
            };
        }

        // --------------------------------------------------------
        // ARMY OVERVIEW
        // --------------------------------------------------------
        const btnArmy = document.getElementById("btn-army-overview");
        if (btnArmy) {
            btnArmy.onclick = () => {
                PanelManager.show("armiesPanel");
            };
        }

        // --------------------------------------------------------
        // BATTLE REPORTS
        // --------------------------------------------------------
        const btnReports = document.getElementById("btn-battle-reports");
        if (btnReports) {
            btnReports.onclick = () => {
                PanelManager.show("battleReportPanel");
            };
        }

        // --------------------------------------------------------
        // TRAINING & GEAR
        // --------------------------------------------------------
        const btnTraining = document.getElementById("btn-training-gear");
        if (btnTraining) {
            btnTraining.onclick = () => {
                PanelManager.show("heroesPanel");
            };
        }

        // --------------------------------------------------------
        // ARCANE COMMAND (REPLACES SUMMONING)
        // --------------------------------------------------------
        const btnArcane = document.getElementById("btn-arcane");
        if (btnArcane) {
            btnArcane.onclick = () => {
                PanelManager.show("arcanePanel");
            };
        }
    },

    onOpen() {
        console.log("CombatHub opened");
    },

    onClose() {
        // Reserved for cleanup
    }
};

/* ------------------------------------------------------------
   REGISTER WITH PANEL MANAGER
   ------------------------------------------------------------ */
PanelManager.registerPanel("combatHub", window.CombatHub);
