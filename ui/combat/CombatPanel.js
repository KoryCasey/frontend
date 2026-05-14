/* ============================================================
   SHADOWSKINGS — COMBAT PANEL (PARTY COMBAT VERSION)
   ============================================================ */

console.log("[CombatPanel.js] FILE LOADED");

window.combatPanel = {

    panelId: "combatPanel",

    // --------------------------------------------------------
    // INIT — runs when combatPanel.html is injected
    // --------------------------------------------------------
    init(payload) {
        console.log("[combatPanel] init() fired");

        if (window.QuestCombatUI?.init) {
            QuestCombatUI.init();
        } else {
            console.error("[combatPanel] ERROR: QuestCombatUI.init() missing!");
        }
    },

    // --------------------------------------------------------
    // ON OPEN — receives payload from PanelManager.open()
    // --------------------------------------------------------
    onOpen(payload) {
        console.log("[combatPanel] onOpen() fired with payload:", payload);

        // VALID PARTY COMBAT PAYLOAD
        if (
            payload &&
            payload.quest &&
            Array.isArray(payload.heroes) &&
            Array.isArray(payload.enemies)
        ) {
            console.log("[combatPanel] Valid party combat payload detected. Loading UI...");

            if (window.QuestCombatUI?.load) {
                QuestCombatUI.load(payload);
            } else {
                console.error("[combatPanel] ERROR: QuestCombatUI.load() missing!");
            }

            return;
        }

        console.warn("[combatPanel] Invalid or missing payload. Cannot start combat.");
    },

    onClose() {
        console.log("[combatPanel] onClose() fired");
    }
};

// ============================================================
// ⭐ REQUIRED: REGISTER PANEL WITH PANEL MANAGER
// ============================================================
(function registerCombatPanel() {
    if (window.PanelManager?.registerPanel) {
        PanelManager.registerPanel("combatPanel", window.combatPanel);
        console.log("[CombatPanel.js] REGISTERED with PanelManager");
    } else {
        console.error("[CombatPanel.js] ERROR: PanelManager not ready — registration FAILED");
    }
})();
