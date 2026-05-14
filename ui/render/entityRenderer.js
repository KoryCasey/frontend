// ===============================================
// SHADOWSKINGS - Entity Renderer (GLOBAL)
// Seats shrink and disappear with zoom
// Player marker rendered in world space (FIXED)
// ===============================================

const entityRenderer = {

    renderSeats(ctx, state) {
        const zoom = state.camera.zoom;

        for (const seat of state.seats) {
            if (!seat.sprite) continue;

            const effectiveSize = seat.size * zoom;
            if (effectiveSize < 2) continue;

            ctx.drawImage(
                seat.sprite,
                seat.x - effectiveSize / 2,
                seat.y - effectiveSize / 2,
                effectiveSize,
                effectiveSize
            );
        }
    },

    renderPlayer(ctx, state) {
        const player = state.player;
        if (!player) return;

        const sprite = state.sprites.playerMarker;
        if (!sprite) return;

        const zoom = state.camera.zoom;
        const baseSize = 1400;
        const size = baseSize * zoom;

        ctx.drawImage(
            sprite,
            player.worldX - size / 2,
            player.worldY - size / 2,
            size,
            size
        );
    }
};

window.entityRenderer = entityRenderer;
