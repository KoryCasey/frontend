// ===============================================
// SHADOWSKINGS — WORLD MAP STATE (GLOBAL)
// PERSISTENT CAMERA VERSION (NO SNAPBACK)
// ===============================================

const worldMapState = {

    // -------------------------------------------
    // WORLD DIMENSIONS (FLAT WORLD)
    // -------------------------------------------
    worldWidth: 50000,
    worldHeight: 50000,

    // -------------------------------------------
    // CAMERA (PERSISTENT — ONLY SET DEFAULT ONCE)
    // -------------------------------------------
    camera: {
        x: null,      // null = not initialized yet
        y: null,
        zoom: null,

        minZoom: 0.05,
        maxZoom: 4.0,
        speed: 1.0
    },

    // -------------------------------------------
    // TILE SYSTEM
    // -------------------------------------------
    tileSize: 256,
    tiles: [],

    // -------------------------------------------
    // PLAYER (SHADOWMERE MARKER ON WORLD MAP)
    // -------------------------------------------
    player: {
        worldX: 0,
        worldY: 0,
        selected: false
    },

    // -------------------------------------------
    // SEATS / ENTITIES
    // -------------------------------------------
    seats: [],

    // -------------------------------------------
    // SPRITES (LOADED BY worldMapLoader.js)
    // -------------------------------------------
    sprites: {
        // Tiles
        tileShadowmere: null,
        tilePlains: null,
        tileMountain: null,
        tileWater: null,
        tileCorrupted: null,

        // Throne / Seats
        warlord: null,
        thornRegent: null,
        darkCastellan: null,
        shadowArbiter: null,
        shadowWard: null,

        // Seat FX
        basepedistal: null,
        seatglow_green: null,
        seatglow_gold: null,
        seat_selectring: null,

        // Player marker (Shadowmere)
        playerMarker: null
    },

    // -------------------------------------------
    // UPDATE LOOP (OPTIONAL)
    // -------------------------------------------
    update(deltaTime) {
        // No-op for now
    }
};

window.worldMapState = worldMapState;
