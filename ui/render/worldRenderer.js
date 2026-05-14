// ============================================================
// SHADOWSKINGS — WORLD RENDERER (FINAL + SINGLE WORLDREADY FIRE)
// ============================================================

const worldRenderer = {

    firstFrame: true,
    worldReadyFired: false,   // ⭐ NEW: Prevent duplicate WorldReady events

    render() {
        if (!mapEngine.canvas || !mapEngine.ctx || !window.worldMapState) return;

        // ⭐ FIRST VALID FRAME — world is fully loaded
        if (this.firstFrame) {
            this.firstFrame = false;

            console.log("[worldRenderer] World ready — initializing systems");

            // Initialize stash system ONLY when world is ready
            if (window.StashSystem && typeof StashSystem.init === "function") {
                StashSystem.init();
            }

            // Initialize TreeSystem
            if (window.TreeSystem && typeof TreeSystem.init === "function") {
                TreeSystem.init();
            }

            // ⭐ FIRE ONE SINGLE WORLDREADY EVENT
            if (!this.worldReadyFired) {
                this.worldReadyFired = true;
                document.dispatchEvent(new Event("WorldReady"));
                console.log("[worldRenderer] WorldReady dispatched (single-fire)");
            }
        }

        const ctx    = mapEngine.ctx;
        const canvas = mapEngine.canvas;
        const state  = worldMapState;
        const cam    = state.camera;

        // Clear screen
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();

        // Apply camera zoom
        ctx.scale(cam.zoom, cam.zoom);

        // Translate so camera.x/y is the world center
        ctx.translate(
            (canvas.width  / 2) / cam.zoom - cam.x,
            (canvas.height / 2) / cam.zoom - cam.y
        );

        // ------------------------------------------------------------
        // WORLD LAYERS (TILES → TREES → SEATS → STASHES → PLAYER → FX)
        // ------------------------------------------------------------

        // Tiles
        if (window.tileRenderer && typeof tileRenderer.renderTiles === "function") {
            tileRenderer.renderTiles(ctx, state);
        }

        // Trees (Shadowmere landscape)
        if (window.TreeSystem && typeof TreeSystem.render === "function") {
            TreeSystem.render(ctx, cam);
        }

        // Seats (kingdoms)
        if (window.entityRenderer && typeof entityRenderer.renderSeats === "function") {
            entityRenderer.renderSeats(ctx, state);
        }

        // ------------------------------------------------------------
        // STASHES (DRAWN ABOVE SEATS, BELOW PLAYER)
        // ------------------------------------------------------------
        if (window.StashSystem && Array.isArray(StashSystem.stashes)) {
            for (const s of StashSystem.stashes) {
                if (!s || isNaN(s.x) || isNaN(s.y)) continue;

                const img = (s.type === "gold")
                    ? StashSystem.goldImg
                    : StashSystem.manaImg;

                if (img && img.complete) {
                    ctx.drawImage(img, s.x - 40, s.y - 40, 80, 80);
                }
            }
        }

        // Player marker
        if (window.entityRenderer && typeof entityRenderer.renderPlayer === "function") {
            entityRenderer.renderPlayer(ctx, state);
        }

        // Arcane FX (MUST be inside camera transform)
        if (window.ArcaneFX && typeof ArcaneFX.renderInside === "function") {
            ArcaneFX.renderInside(ctx);
        }

        ctx.restore();
    }
};

window.worldRenderer = worldRenderer;
