// ===============================================
// SHADOWSKINGS — MAP ACTION CONTROLLER (WORLD-SPACE VERSION)
// ===============================================

console.log("[MapActionController] Loaded");

const MapActionController = {

    /**
     * Execute a map action against the current selection.
     * @param {string} action - Action name ("teleport", "attack", etc.)
     * @param {object} selection - The selected tile/seat/kingdom object
     */
    execute(action, selection) {
        console.log(`[MapActionController] Executing action: ${action}`, selection);

        switch (action) {

            // ---------------------------------------------------------
            // TELEPORT — CLEAN WORLD-SPACE TELEPORT
            // ---------------------------------------------------------
            case "teleport": {
                if (!selection) {
                    console.warn("[MapActionController] No selection for teleport");
                    return;
                }

                const player = this.getPlayer();
                if (!player) {
                    console.warn("[MapActionController] No player for teleport");
                    return;
                }

                if (typeof selection.worldX !== "number" || typeof selection.worldY !== "number") {
                    console.warn("[MapActionController] Selection missing worldX/worldY for teleport", selection);
                    return;
                }

                this.teleportPlayerTo(player, selection.worldX, selection.worldY);
                break;
            }

            // ---------------------------------------------------------
            // ATTACK — OPEN TACTICAL COMBAT PANEL
            // ---------------------------------------------------------
            case "attack": {
                console.log("[MapActionController] Opening Tactical Combat Panel with selection:", selection);

                if (window.PanelManager) {
                    PanelManager.show("tacticalCombatPanel", selection);
                } else {
                    console.error("[MapActionController] PanelManager missing — cannot open tacticalCombatPanel");
                }

                break;
            }

            // ---------------------------------------------------------
            // SCOUT — WORLD MAP MISSION
            // ---------------------------------------------------------
            case "scout":
                this.spawnMission("scout", selection);
                break;

            // ---------------------------------------------------------
            // REINFORCE — WORLD MAP MISSION
            // ---------------------------------------------------------
            case "reinforce":
                this.spawnMission("reinforce", selection);
                break;

            // ---------------------------------------------------------
            // SABOTAGE — WORLD MAP MISSION
            // ---------------------------------------------------------
            case "sabotage":
                this.spawnMission("sabotage", selection);
                break;

            // ---------------------------------------------------------
            // LOOT — WORLD MAP MISSION
            // ---------------------------------------------------------
            case "loot":
                this.spawnMission("loot", selection);
                break;

            // ---------------------------------------------------------
            // UNKNOWN ACTION
            // ---------------------------------------------------------
            default:
                console.warn("[MapActionController] Unknown action:", action);
                break;
        }
    },

    // ============================================================
    // INTERNAL HELPERS
    // ============================================================

    getPlayer() {
        if (window.GameEngine && GameEngine.state && GameEngine.state.player) {
            return GameEngine.state.player;
        }
        return null;
    },

    spawnMission(type, selection) {
        if (!selection) {
            console.warn(`[MapActionController] No selection for ${type}`);
            return;
        }

        if (window.MapUnits && typeof MapUnits.spawnMission === "function") {
            MapUnits.spawnMission(type, selection);
        } else {
            console.warn(`[MapActionController] MapUnits.spawnMission missing for ${type}`);
        }
    },

    teleportPlayerTo(player, worldX, worldY) {
        if (!window.PlayerPlacementEngine ||
            typeof PlayerPlacementEngine.teleportTo !== "function") {
            console.warn("[MapActionController] PlayerPlacementEngine.teleportTo missing");
            return;
        }

        PlayerPlacementEngine.teleportTo(worldX, worldY);
        console.log(`[MapActionController] Teleported player to (${worldX}, ${worldY})`);
    }
};

window.MapActionController = MapActionController;
