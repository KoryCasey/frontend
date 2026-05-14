// ============================================================
// SHADOWSKINGS — PLAYER PLACEMENT ENGINE (WORLD-SPACE VERSION)
// FINAL CLEAN VERSION + WORLD BOUNDS CLAMP
// ============================================================

(function (window) {
    "use strict";

    const PlayerPlacementEngine = {
        init,
        teleportTo
    };

    // ------------------------------------------------------------
    // INIT — Ensure player has world-space coordinates
    // ------------------------------------------------------------
    function init(player) {
        if (!player) {
            console.error("[PlayerPlacementEngine] init() called without player");
            return;
        }

        // Attach player to worldMapState so map + FX can use it
        if (window.worldMapState) {
            window.worldMapState.player = player;
        }

        // Expose globally
        window.playerState = player;

        // If player already has coords, sync and exit
        if (typeof player.worldX === "number" && typeof player.worldY === "number") {
            console.log("[PlayerPlacementEngine] Player already has world coords:",
                player.worldX, player.worldY);

            syncWorldState(player.worldX, player.worldY);
            return;
        }

        // Otherwise assign a safe starting position
        assignStartingWorldPosition(player);
    }

    // ------------------------------------------------------------
    // TELEPORT — Clean world-space teleport with bounds clamp
    // ------------------------------------------------------------
    function teleportTo(worldX, worldY) {
        const player = window.GameEngine?.state?.player;
        if (!player) {
            console.error("[PlayerPlacementEngine] teleportTo() called with no player loaded");
            return;
        }

        const { x: safeX, y: safeY } = clampToWorld(worldX, worldY);

        player.worldX = safeX;
        player.worldY = safeY;

        console.log(`[PlayerPlacementEngine] Teleported player to (${safeX}, ${safeY})`);

        // Keep global state updated
        window.playerState = player;

        // Sync worldMapState
        syncWorldState(safeX, safeY);

        // Center camera if map is open
        if (window.mapEngine && typeof mapEngine.centerOn === "function") {
            mapEngine.centerOn(safeX, safeY);
        }
    }

    // ------------------------------------------------------------
    // CLAMP TO WORLD BOUNDS
    // ------------------------------------------------------------
    function clampToWorld(x, y) {
        const state = window.worldMapState;
        if (!state) return { x, y };

        const halfW = state.worldWidth  / 2;
        const halfH = state.worldHeight / 2;

        let safeX = x;
        let safeY = y;

        if (safeX < -halfW) safeX = -halfW;
        if (safeX >  halfW) safeX =  halfW;

        if (safeY < -halfH) safeY = -halfH;
        if (safeY >  halfH) safeY =  halfH;

        return { x: safeX, y: safeY };
    }

    // ------------------------------------------------------------
    // SYNC WORLD STATE
    // ------------------------------------------------------------
    function syncWorldState(x, y) {
        if (!window.worldMapState) return;

        worldMapState.player = window.playerState;
        worldMapState.playerX = x;
        worldMapState.playerY = y;
    }

    // ------------------------------------------------------------
    // ASSIGN STARTING POSITION — World-space version
    // ------------------------------------------------------------
    function assignStartingWorldPosition(player) {
        const state = window.worldMapState;
        if (!state) {
            console.error("[PlayerPlacementEngine] worldMapState missing — cannot assign position");
            return;
        }

        const startX = (Math.random() - 0.5) * state.worldWidth * 0.1;
        const startY = (Math.random() - 0.5) * state.worldHeight * 0.1;

        player.worldX = startX;
        player.worldY = startY;

        console.log("[PlayerPlacementEngine] Assigned starting world position:", startX, startY);

        window.playerState = player;

        syncWorldState(startX, startY);
    }

    // ------------------------------------------------------------
    // EXPORT
    // ------------------------------------------------------------
    window.PlayerPlacementEngine = PlayerPlacementEngine;

})(window);
