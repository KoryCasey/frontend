// ============================================================
// SHADOWSKINGS — PLAYER PLACEMENT ENGINE (WORLD COORDS)
// Places player in world-space (worldX, worldY) on valid land
// ============================================================

const PlayerPlacementEngine = {

    /**
     * Initialize player world position.
     * - If player already has worldX/worldY, keep them.
     * - Otherwise, find a random land coordinate and assign it.
     *
     * @param {Object} player
     */
    init(player) {
        if (!player) {
            console.warn("PlayerPlacementEngine.init: no player object.");
            return;
        }

        // If already placed in world-space, do nothing
        if (typeof player.worldX === "number" && typeof player.worldY === "number") {
            console.log("PlayerPlacementEngine: player already has world coords:", player.worldX, player.worldY);
            return;
        }

        if (!window.worldMapState || typeof worldMapState.worldWidth !== "number" || typeof worldMapState.worldHeight !== "number") {
            console.error("PlayerPlacementEngine: worldMapState missing or invalid.");
            // Fallback: center
            player.worldX = 0;
            player.worldY = 0;
            return;
        }

        if (!window.tileSystem || typeof tileSystem.getBiomeAt !== "function") {
            console.error("PlayerPlacementEngine: tileSystem or getBiomeAt missing.");
            // Fallback: center
            player.worldX = 0;
            player.worldY = 0;
            return;
        }

        const halfW = worldMapState.worldWidth  / 2;
        const halfH = worldMapState.worldHeight / 2;

        function isLand(x, y) {
            const biome = tileSystem.getBiomeAt(x, y);
            return biome !== "water";
        }

        const maxAttempts = 2000;
        let placed = false;

        for (let i = 0; i < maxAttempts; i++) {
            const x = (Math.random() - 0.5) * worldMapState.worldWidth;
            const y = (Math.random() - 0.5) * worldMapState.worldHeight;

            if (x < -halfW || x > halfW || y < -halfH || y > halfH) continue;
            if (!isLand(x, y)) continue;

            player.worldX = x;
            player.worldY = y;
            placed = true;
            console.log("PlayerPlacementEngine: placed player at world coords:", x, y);
            break;
        }

        if (!placed) {
            console.warn("PlayerPlacementEngine: failed to find land, placing at center.");
            player.worldX = 0;
            player.worldY = 0;
        }
    }
};

window.PlayerPlacementEngine = PlayerPlacementEngine;
