//
// ArmyManager.js
// Manages trained armies (individual units) for the player
//

export const ArmyManager = {

    armies: [],

    // ---------------------------------------------------------
    // LOAD FROM STORAGE (optional, safe fallback)
    // ---------------------------------------------------------
    load() {
        try {
            const saved = localStorage.getItem("SK_ARMIES");
            this.armies = saved ? JSON.parse(saved) : [];
        } catch (err) {
            console.error("ArmyManager.load() failed:", err);
            this.armies = [];
        }
    },

    // ---------------------------------------------------------
    // SAVE TO STORAGE
    // ---------------------------------------------------------
    save() {
        try {
            localStorage.setItem("SK_ARMIES", JSON.stringify(this.armies));
        } catch (err) {
            console.error("ArmyManager.save() failed:", err);
        }
    },

    // ---------------------------------------------------------
    // GET ALL TRAINED ARMIES
    // ---------------------------------------------------------
    getArmies() {
        return this.armies;
    },

    // ---------------------------------------------------------
    // TRAIN A SPECIFIC UNIT
    // ---------------------------------------------------------
    trainArmy(raceId, unit) {
        if (!unit || !unit.type) {
            console.error("ArmyManager.trainArmy(): Invalid unit:", unit);
            return null;
        }

        const trained = {
            id: crypto.randomUUID(),
            race: raceId,
            type: unit.type,
            attack: unit.attack,
            defense: unit.defense,
            cost: unit.cost,
            trainTime: unit.trainTime,
            timestamp: Date.now()
        };

        this.armies.push(trained);
        this.save();

        return trained;
    },

    // ---------------------------------------------------------
    // REMOVE A TRAINED ARMY (after deployment or deletion)
    // ---------------------------------------------------------
    removeArmy(id) {
        this.armies = this.armies.filter(a => a.id !== id);
        this.save();
    },

    // ---------------------------------------------------------
    // CLEAR ALL ARMIES (debug / reset)
    // ---------------------------------------------------------
    clear() {
        this.armies = [];
        this.save();
    }
};

// Auto‑load on import
ArmyManager.load();
