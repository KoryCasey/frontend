// ===============================================
// SHADOWSKINGS — SEAT PLACEMENT SYSTEM (CLEAN VERSION)
// Perfect circular throne rings + world spread
// ===============================================

const seatPlacement = {

    generateSeats() {
        const seats = [];

        // -----------------------------------------
        // WORLD CENTER (0,0)
        // -----------------------------------------
        const centerX = 0;
        const centerY = 0;

        // -----------------------------------------
        // FINAL SEAT COUNTS
        // -----------------------------------------
        const thornCount     = 7;    // Tier 1
        const arbiterCount   = 14;   // Tier 2
        const castellanCount = 21;   // Tier 3
        const wardCount      = 600;  // Tier 4
        // Warlord = 1

        // -----------------------------------------
        // BIOME FILTERS
        // -----------------------------------------
        const isLand = (x, y) => tileSystem.getBiomeAt(x, y) !== "water";
        const isShadowmere = (x, y) => tileSystem.getBiomeAt(x, y) === "shadowmere";

        // -----------------------------------------
        // TIER 0 — WARLORD (CENTER)
        // -----------------------------------------
        seats.push({
            id: "throne",
            type: "warlord",
            typeName: "Warlord Seat",
            tier: 0,
            x: centerX,
            y: centerY,
            size: 2400,
            sprite: worldMapState.sprites.warlord,

            // Placeholder data for unified SeatPanel
            owner: { playerName: "Unclaimed", factionName: "-", houseName: "-" },
            heroes: [],
            troops: []
        });

        // -----------------------------------------
        // RING GENERATOR (CLEAN)
        // -----------------------------------------
        const generateRing = (count, radius, type, size, spriteKey, typeName) => {
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2;

                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;

                if (!isLand(x, y)) continue;

                seats.push({
                    id: `${type}_${i}`,
                    type,
                    typeName,
                    tier: type === "thornRegent" ? 1 :
                          type === "shadowArbiter" ? 2 :
                          type === "darkCastellan" ? 3 : 4,
                    x,
                    y,
                    size,
                    sprite: worldMapState.sprites[spriteKey],

                    // Placeholder data for unified SeatPanel
                    owner: { playerName: "Unclaimed", factionName: "-", houseName: "-" },
                    heroes: [],
                    troops: []
                });
            }
        };

        // -----------------------------------------
        // TIER 1 — THORN REGENTS
        // -----------------------------------------
        generateRing(
            thornCount,
            worldMapState.worldWidth * 0.06,
            "thornRegent",
            1500,
            "thornRegent",
            "Thorn Regent Seat"
        );

        // -----------------------------------------
        // TIER 2 — SHADOW ARBITERS
        // -----------------------------------------
        generateRing(
            arbiterCount,
            worldMapState.worldWidth * 0.10,
            "shadowArbiter",
            1400,
            "shadowArbiter",
            "Shadow Arbiter Seat"
        );

        // -----------------------------------------
        // TIER 3 — DARK CASTELLANS
        // -----------------------------------------
        generateRing(
            castellanCount,
            worldMapState.worldWidth * 0.14,
            "darkCastellan",
            1600,
            "darkCastellan",
            "Dark Castellan Seat"
        );

        // -----------------------------------------
        // TIER 4 — SHADOW WARDS (WORLD SPREAD)
        // Avoid Shadowmere + avoid inner core
        // -----------------------------------------
        const innerCoreRadius = worldMapState.worldWidth * 0.20;

        let attempts = 0;
        let placed = 0;

        while (placed < wardCount && attempts < wardCount * 20) {
            attempts++;

            const x = (Math.random() - 0.5) * worldMapState.worldWidth;
            const y = (Math.random() - 0.5) * worldMapState.worldHeight;

            if (!isLand(x, y)) continue;
            if (isShadowmere(x, y)) continue;

            const dx = x - centerX;
            const dy = y - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < innerCoreRadius) continue;

            seats.push({
                id: `ward_${placed}`,
                type: "shadowWard",
                typeName: "Shadow Ward Seat",
                tier: 4,
                x,
                y,
                size: 1000,
                sprite: worldMapState.sprites.shadowWard,

                // Placeholder data for unified SeatPanel
                owner: { playerName: "Unclaimed", factionName: "-", houseName: "-" },
                heroes: [],
                troops: []
            });

            placed++;
        }

        return seats;
    }
};

window.seatPlacement = seatPlacement;


// ===============================================
// CLICK HIT-TEST: find seat at world coordinates
// ===============================================

seatPlacement.getSeatAt = function (worldX, worldY) {
    if (!window.worldMapState?.seats) return null;

    for (const seat of worldMapState.seats) {
        const dx = worldX - seat.x;
        const dy = worldY - seat.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const radius = seat.size / 2;

        if (dist <= radius) {
            return seat;
        }
    }

    return null;
};


// ===============================================
// REFRESH-SAFE PATCHING (for future worldMapRefresh.js)
// ===============================================

seatPlacement.updateSeat = function (seatData) {
    if (!window.worldMapState?.seats) return;

    const seat = worldMapState.seats.find(s => s.id === seatData.id);
    if (!seat) return;

    if (seatData.owner !== undefined) seat.owner = seatData.owner;
    if (seatData.faction !== undefined) seat.faction = seatData.faction;
    if (seatData.shield !== undefined) seat.shield = seatData.shield;

    if (window.worldRenderer?.updateSeatSprite) {
        worldRenderer.updateSeatSprite(seat);
    }
};
