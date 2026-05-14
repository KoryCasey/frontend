// ===============================================
// SHADOWSKINGS — WORLD MAP LOADER (GLOBAL)
// Loads tile sprites + seat sprites + player marker + generates seats
// ===============================================

const worldMapLoader = {

    async loadWorldData() {
        await this.loadSprites();
        await this.loadSeats();
        console.log("[worldMapLoader] World data loaded.");
    },

    async loadSprites() {
        const load = (src) => {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = src;
            });
        };

        // -----------------------------------------
        // 🧱 TILE SPRITES
        // -----------------------------------------
        worldMapState.sprites.tileShadowmere = await load("assets/world/tiles/shadowmere_tile.png");
        worldMapState.sprites.tilePlains     = await load("assets/world/tiles/plains_tile.png");
        worldMapState.sprites.tileMountain   = await load("assets/world/tiles/mountain_tile.png");
        worldMapState.sprites.tileWater      = await load("assets/world/tiles/water_tile.png");
        worldMapState.sprites.tileCorrupted  = await load("assets/world/tiles/corrupted_tile.png");

        // -----------------------------------------
        // 👑 THRONE-ROOM SEAT SPRITES (FINAL CORRECT MAPPING)
        // -----------------------------------------
        worldMapState.sprites.warlord       = await load("assets/Thone Room/warlordsprite.png");
        worldMapState.sprites.thornRegent   = await load("assets/Thone Room/thornsprite.png");
        worldMapState.sprites.darkCastellan = await load("assets/Thone Room/Castellansprite.png");
        worldMapState.sprites.shadowArbiter = await load("assets/Thone Room/arbitersprite.png");
        worldMapState.sprites.shadowWard    = await load("assets/Thone Room/wardsprite.png");

        // -----------------------------------------
        // ✨ OPTIONAL EFFECT SPRITES
        // -----------------------------------------
        worldMapState.sprites.basepedistal    = await load("assets/Thone Room/basepedistal.png");
        worldMapState.sprites.seatglow_green  = await load("assets/Thone Room/seatglow_faction_green.png");
        worldMapState.sprites.seatglow_gold   = await load("assets/Thone Room/seatglow_faction_gold.png");
        worldMapState.sprites.seat_selectring = await load("assets/Thone Room/seat_selectring.png");

        // -----------------------------------------
        // 🧍 PLAYER MARKER SPRITE (SHADOWMERE STYLE)
        // -----------------------------------------
        worldMapState.sprites.playerMarker = await load("assets/world/players/player_marker_shadowmere.png");

        console.log("[worldMapLoader] Sprites loaded.");
    },

    async loadSeats() {
        if (!window.seatPlacement) {
            console.error("[worldMapLoader] seatPlacement not loaded.");
            worldMapState.seats = [];
            return;
        }

        worldMapState.seats = seatPlacement.generateSeats();
        console.log("[worldMapLoader] Seats generated:", worldMapState.seats.length);
    }
};

window.worldMapLoader = worldMapLoader;


// ============================================================
// DELTA FETCH (STUB FOR REFRESH SYSTEM)
// ============================================================
// This is called by worldMapRefresh.tick()
// Later you can replace this with a server call or local simulation.
worldMapLoader.fetchDeltas = async function () {
    return {
        updatedSeats: [],   // e.g. [{ id, owner, faction, shield }]
        updatedUnits: [],   // e.g. [{ id, x, y, phase }]
        removedUnits: []    // e.g. ["unit_123"]
    };
};
