// ===============================================
// SHADOWSKINGS — WORLD MAP STATE (GLOBAL)
// Holds camera, world dimensions, tiles, seats, sprites
// ===============================================

const worldMapState = {
    // World size (adjust as needed)
    worldWidth: 50000,
    worldHeight: 50000,

    // Camera state
    camera: {
        x: 0,
        y: 0,
        zoom: 1,
        speed: 1.0
    },

    // Tile size (must match your tile sprites)
    tileSize: 256,

    // Array of tile objects:
    // { x, y, size, sprite }
    tiles: [],

    // Seats (warlord, throne, etc.)
    seats: [],

    // Sprites for tiles + seats
    sprites: {
        // Tiles
        tileShadowmere: null,
        tilePlains: null,
        tileMountain: null,
        tileWater: null,
        tileCorrupted: null,

        // Seats
        throne: null,
        seatTier1: null,
        seatTier2: null,
        seatTier3: null
    },

    // Optional update hook (camera smoothing, etc.)
    update(deltaTime) {
        // No-op for now
    }
};

window.worldMapState = worldMapState;
