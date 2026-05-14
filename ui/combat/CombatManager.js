// ============================================================
// SHADOWSKINGS — COMBAT PANEL CONTROLLER (GLOBAL VERSION)
// ============================================================

window.combatPanel = {

    init() {
        console.log("combatPanel initialized");
    },

    onOpen(payload) {
        console.log("combatPanel.onOpen payload:", payload);

        // Pass hero + quest to UI
        if (window.QuestCombatUI && typeof QuestCombatUI.load === "function") {
            QuestCombatUI.load(payload);
        } else {
            console.error("QuestCombatUI.load() missing!");
        }
    }
};
