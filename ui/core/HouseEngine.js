// E:\Shadowskings_1.0\engine\politics\HouseEngine.js

console.log("[HouseEngine] Loaded");

const HouseEngine = {

    houses: [],

    async init() {
        try {
            const res = await fetch("data/factions/houses.json");
            const json = res.ok ? await res.json() : {};

            this.houses = json?.houses || [];

            // ============================================================
            // ⭐ PERMANENT SIGIL NORMALIZATION
            // Ensures sigils ALWAYS point to assets/HouseSigil/
            // ============================================================
            this.houses.forEach(h => {
                if (h.sigil && !h.sigil.includes("assets/HouseSigil/")) {
                    h.sigil = "assets/HouseSigil/" + h.sigil;
                }
            });

            console.log("[HouseEngine] Houses loaded:", this.houses.length);

        } catch (err) {
            console.error("[HouseEngine] Error loading houses:", err);
            this.houses = [];
        }
    },

    // ============================================================
    // SAVE (no-op for browser build)
    // ============================================================
    save() {
        console.log("[HouseEngine] save() called (no-op in this build).");
    },

    // ============================================================
    // GETTERS
    // ============================================================
    getHouses() {
        return this.houses;
    },

    getHouseById(id) {
        return this.houses.find(h => h.id === id);
    },

    getGenerals(houseId) {
        const house = this.getHouseById(houseId);
        return house?.generals || [];
    },

    getMarshal(houseId) {
        const house = this.getHouseById(houseId);
        return house?.marshal || null;
    },

    // ============================================================
    // ADD FACTION TO HOUSE
    // ============================================================
    addFactionToHouse(houseId, factionId) {
        const house = this.getHouseById(houseId);
        if (!house) return;

        if (!house.factions) house.factions = [];

        if (!house.factions.includes(factionId)) {
            house.factions.push(factionId);
            this.save();
        }

        // Update faction side — only if FactionEngine is ready
        if (window.FactionEngine && typeof FactionEngine.assignHouse === "function") {
            FactionEngine.assignHouse(factionId, houseId);
        } else {
            console.warn("[HouseEngine] FactionEngine not ready — deferring assignHouse");
            setTimeout(() => this.addFactionToHouse(houseId, factionId), 200);
        }
    },

    // ============================================================
    // ⭐ JOIN HOUSE (WITH PLAYER-READY RETRY)
    // ============================================================
    joinHouse(houseId) {
        console.log("[HouseEngine] joinHouse:", houseId);

        // Player not loaded yet → retry
        if (!GameEngine.state.player) {
            console.warn("[HouseEngine] Player not loaded yet — retrying in 200ms...");
            setTimeout(() => this.joinHouse(houseId), 200);
            return false;
        }

        const house = this.getHouseById(houseId);
        if (!house) {
            console.error("[HouseEngine] House not found:", houseId);
            return false;
        }

        // Assign player to the house
        GameEngine.state.player.houseId = houseId;

        console.log("[HouseEngine] Player joined house:", house.name);
        return true;
    }
};

window.HouseEngine = HouseEngine;
