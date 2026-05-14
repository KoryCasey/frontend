/* ============================================================
   SHADOWSKINGS — QUEST → COMBAT BRIDGE (GLOBAL VERSION)
   ============================================================ */
/*
   This file is responsible for:
   - Receiving a quest selection from questsPanel
   - Loading hero + quest + enemy data
   - Opening the combat panel with the correct payload
   - Passing quest + hero + enemy to QuestCombatUI and questCombatEngine
*/

window.QuestCombat = {

    start(questId) {
        const quest = window.GameEngine.getQuestById(questId);
        const hero = window.GameEngine.getActiveHero();

        if (!quest) {
            console.error("QuestCombat: Quest not found:", questId);
            return;
        }

        if (!hero) {
            console.error("QuestCombat: No active hero selected.");
            return;
        }

        // ============================================================
        // LOAD ENEMY DATA FOR THIS QUEST
        // ============================================================
        const enemyId = quest.enemyId;
        const enemy = window.GameEngine.getEnemyById(enemyId);

        if (!enemy) {
            console.error("QuestCombat: Enemy not found for quest:", questId, "enemyId:", enemyId);
            return;
        }

        // ============================================================
        // FINAL PAYLOAD FOR COMBAT PANEL
        // ============================================================
        const payload = {
            quest: quest,
            hero: hero,
            enemy: enemy
        };

        window.PanelManager.open("combatPanel", payload);
    }
};

/* ============================================================
   HOOK FOR QUESTS PANEL
   ============================================================ */

window.startQuestCombat = function (questId) {
    window.QuestCombat.start(questId);
};
