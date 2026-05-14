// ===============================================
// Shadowskings - Tile Renderer (GLOBAL)
// Original Clean Version
// ===============================================

const tileRenderer = {
    renderTiles(ctx, state) {

        for (const tile of state.tiles) {
            if (!tile.sprite) continue;

            // Draw in WORLD SPACE — tile.x and tile.y ARE world coords
            ctx.drawImage(
                tile.sprite,
                tile.x,
                tile.y,
                tile.size,
                tile.size
            );
        }
    }
};

window.tileRenderer = tileRenderer;
