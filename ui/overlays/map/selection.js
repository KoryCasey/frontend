// ===============================================
// SHADOWSKINGS — MAP SELECTION SYSTEM (FINAL)
// Stash-safe, land + seat aware
// ===============================================

const mapSelection = {
    CLICK_RADIUS: 800,
    current: null,

    init() {
        console.log("[mapSelection] Initialized");
    },

    // ============================================================
    // PUBLIC API
    // ============================================================

    selectSeat(seatObj) {
        // Land selection coming from inputHandler dblclick
        if (seatObj && seatObj.kind === "land") {
            const selection = {
                kind: "land",
                id: seatObj.id ?? null,
                worldX: seatObj.worldX,
                worldY: seatObj.worldY,
                playerName: "Unclaimed",
                race: "None",
                house: "None",
                faction: "None"
            };

            this.applySelection(selection);
            return;
        }

        // Normal seat selection
        if (!seatObj) {
            console.warn("[mapSelection] selectSeat called with null/undefined");
            return;
        }

        const selection = {
            kind: "seat",
            seatType: seatObj.type,
            id: seatObj.id,
            worldX: seatObj.x,
            worldY: seatObj.y,
            playerName: "Unclaimed",
            race: "None",
            house: "None",
            faction: "None"
        };

        this.applySelection(selection);
    },

    clear() {
        this.clearSelection();
    },

    // ============================================================
    // INTERNAL SELECTION PIPELINE
    // ============================================================

    handleClick(worldX, worldY) {
        if (!window.worldMapState) return;

        // 1) Seats
        const seatHit = this.hitTestSeats(worldX, worldY);
        if (seatHit) return this.applySelection(seatHit);

        // 2) Kingdoms
        const kingdomHit = this.hitTestKingdoms(worldX, worldY);
        if (kingdomHit) return this.applySelection(kingdomHit);

        // 3) Tiles
        const tileHit = this.hitTestTiles(worldX, worldY);
        if (tileHit) return this.applySelection(tileHit);

        // 4) Nothing hit
        this.clearSelection();
    },

    // ============================================================
    // HIT TESTS
    // ============================================================

    hitTestSeats(worldX, worldY) {
        const seats = window.worldMapState.seats || [];
        if (!seats.length) return null;

        let best = null;
        let bestDist = Infinity;

        for (const seat of seats) {
            const dx = worldX - seat.x;
            const dy = worldY - seat.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.CLICK_RADIUS && dist < bestDist) {
                best = seat;
                bestDist = dist;
            }
        }

        if (!best) return null;

        return {
            kind: "seat",
            seatType: best.type,
            id: best.id,
            worldX: best.x,
            worldY: best.y,
            playerName: "Unclaimed",
            race: "None",
            house: "None",
            faction: "None"
        };
    },

    hitTestKingdoms(worldX, worldY) {
        const kingdoms = window.worldMapState.kingdoms || [];
        if (!kingdoms.length) return null;

        let best = null;
        let bestDist = Infinity;

        for (const k of kingdoms) {
            const dx = worldX - k.x;
            const dy = worldY - k.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.CLICK_RADIUS && dist < bestDist) {
                best = k;
                bestDist = dist;
            }
        }

        if (!best) return null;

        return {
            kind: "kingdom",
            id: best.id,
            worldX: best.x,
            worldY: best.y,
            playerName: best.playerName || "Unknown",
            race: best.race || "Unknown",
            house: best.house || "Unknown",
            faction: best.faction || "Unknown"
        };
    },

    hitTestTiles(worldX, worldY) {
        const tiles = window.worldMapState.tiles || [];
        if (!tiles.length) return null;

        for (const t of tiles) {
            const half = t.size / 2;
            if (
                worldX >= t.x - half &&
                worldX <= t.x + half &&
                worldY >= t.y - half &&
                worldY <= t.y + half
            ) {
                return {
                    kind: "tile",
                    worldX,
                    worldY,
                    biome: t.biome,
                    playerName: "Unclaimed",
                    race: "None",
                    house: "None",
                    faction: "None"
                };
            }
        }

        return null;
    },

    // ============================================================
    // APPLY / CLEAR
    // ============================================================

    applySelection(selection) {
        // ⭐ NEVER clear stash selections
        if (selection.isStash) {
            console.log("[mapSelection] Stash selection locked:", selection);
            this.current = selection;
            if (window.MapActionBar) MapActionBar.setSelection(selection);
            return;
        }

        this.current = selection;
        console.log("[mapSelection] Selection:", selection);

        if (window.MapActionBar) {
            MapActionBar.setSelection(selection);
        }
    },

    clearSelection() {
        // ⭐ If current is stash, DO NOT CLEAR
        if (this.current && this.current.isStash) {
            console.log("[mapSelection] Prevented stash clear");
            return;
        }

        this.current = null;
        console.log("[mapSelection] Clear selection");

        if (window.MapActionBar) {
            MapActionBar.clear();
        }
    }
};

window.mapSelection = mapSelection;
