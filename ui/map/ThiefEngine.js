// ============================================================
// SHADOWSKINGS — THIEF ENGINE (LOOT / STEAL)
// Handles: UI-triggered loot actions + world resolution
// ============================================================

console.log("[ThiefEngine] Loaded");

const ThiefEngine = {

    /**
     * Called by MapActionBar when the player clicks LOOT.
     * This simply forwards the mission to MapActionController.
     */
    executeLoot(selection) {
        console.log("[ThiefEngine] executeLoot:", selection);

        if (!selection) {
            console.warn("[ThiefEngine] No selection for loot");
            return;
        }

        if (window.MapActionController) {
            MapActionController.execute("loot", selection);
        } else {
            console.warn("[ThiefEngine] MapActionController missing");
        }
    },

    /**
     * Called by MapUnits.resolveMission() when the thief arrives.
     * This is where the actual resource theft happens.
     */
    resolveWorldLoot(unit) {
        console.log("[ThiefEngine] resolveWorldLoot:", unit);

        // Example: steal 50–150 gold or food
        const amount = Math.floor(50 + Math.random() * 100);

        const payload = {
            stolen: amount,
            resource: (Math.random() < 0.5 ? "gold" : "food"),
            target: unit.selectionSnapshot
        };

        console.log("[ThiefEngine] Loot result:", payload);

        return payload;
    }
};

window.ThiefEngine = ThiefEngine;
