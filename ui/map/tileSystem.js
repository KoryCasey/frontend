// ===============================================
// SHADOWSKINGS — TILE SYSTEM (FINAL CENTERED VERSION)
// ===============================================

const tileSystem = {

    // ---------------------------------------------------------
    // FAST VALUE NOISE
    // ---------------------------------------------------------
    hash(x, y) {
        let n = x * 374761393 + y * 668265263;
        n = (n ^ (n >> 13)) * 1274126177;
        return (n ^ (n >> 16)) >>> 0;
    },

    noise(x, y) {
        const xi = Math.floor(x);
        const yi = Math.floor(y);

        const xf = x - xi;
        const yf = y - yi;

        const h00 = this.hash(xi, yi) / 4294967295;
        const h10 = this.hash(xi + 1, yi) / 4294967295;
        const h01 = this.hash(xi, yi + 1) / 4294967295;
        const h11 = this.hash(xi + 1, yi + 1) / 4294967295;

        const u = xf * xf * (3 - 2 * xf);
        const v = yf * yf * (3 - 2 * yf);

        const nx0 = h00 * (1 - u) + h10 * u;
        const nx1 = h01 * (1 - u) + h11 * u;

        return nx0 * (1 - v) + nx1 * v;
    },

    fbm(x, y) {
        let total = 0;
        let freq = 0.002;
        let amp = 1.0;

        for (let i = 0; i < 4; i++) {
            total += this.noise(x * freq, y * freq) * amp;
            freq *= 2.0;
            amp *= 0.5;
        }

        return total;
    },

    // ---------------------------------------------------------
    // BIOME LOGIC (CENTERED WORLD + SHADOWMERE RING)
    // ---------------------------------------------------------
    getBiomeAt(worldX, worldY) {
        const dx = worldX;
        const dy = worldY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const maxDist = Math.sqrt(
            (worldMapState.worldWidth  / 2) ** 2 +
            (worldMapState.worldHeight / 2) ** 2
        );

        const radial = dist / maxDist;

        const n = this.fbm(worldX, worldY);
        const value = n - radial * 0.4;

        // ---------------------------------------------------------
        // SHADOWMERE RING AROUND THE KINGSEAT (FINAL TUNED VERSION)
        // ---------------------------------------------------------
        if (radial < 0.001) return "plains";      // microscopic stable patch under throne
        if (radial < 0.10)  return "shadowmere";  // Shadowmere immediately around throne
        if (radial < 0.18)  return "plains";      // transition band

        // ---------------------------------------------------------
        // EXISTING BIOME LOGIC
        // ---------------------------------------------------------
        if (value < 0.10) return "water";
        if (value < 0.25) return "plains";
        if (value < 0.45) return "plains";
        if (value < 0.65) return "mountain";

        if (value > 0.70) return "corrupted";

        return "plains";
    },

    getSpriteForBiome(biome) {
        const s = worldMapState.sprites;
        switch (biome) {
            case "water": return s.tileWater;
            case "mountain": return s.tileMountain;
            case "plains": return s.tilePlains;
            case "shadowmere": return s.tileShadowmere;
            case "corrupted": return s.tileCorrupted;
            default: return s.tilePlains;
        }
    },

    // ---------------------------------------------------------
    // VISIBLE TILE GENERATION (FINAL FIXED VERSION)
    // ---------------------------------------------------------
    updateVisibleTiles(canvas, state) {
        const tiles = [];
        const size = state.tileSize;
        const cam = state.camera;

        const halfW = state.worldWidth  / 2;
        const halfH = state.worldHeight / 2;

        const viewW = canvas.width  / cam.zoom;
        const viewH = canvas.height / cam.zoom;

        const startWorldX = cam.x - viewW / 2;
        const startWorldY = cam.y - viewH / 2;
        const endWorldX   = cam.x + viewW / 2;
        const endWorldY   = cam.y + viewH / 2;

        const startX = Math.floor((startWorldX + halfW) / size) - 2;
        const startY = Math.floor((startWorldY + halfH) / size) - 2;
        const endX   = Math.ceil((endWorldX   + halfW) / size) + 2;
        const endY   = Math.ceil((endWorldY   + halfH) / size) + 2;

        for (let tx = startX; tx <= endX; tx++) {
            for (let ty = startY; ty <= endY; ty++) {

                const worldX = tx * size - halfW;
                const worldY = ty * size - halfH;

                if (worldX < -halfW || worldX >= halfW ||
                    worldY < -halfH || worldY >= halfH) {
                    continue;
                }

                const biome = this.getBiomeAt(worldX, worldY);
                const sprite = this.getSpriteForBiome(biome);
                if (!sprite) continue;

                tiles.push({
                    x: worldX,
                    y: worldY,
                    size: size,
                    biome: biome,
                    sprite: sprite
                });
            }
        }

        state.tiles = tiles;
    }
};

window.tileSystem = tileSystem;
