// ============================================================
// SHADOWSKINGS — WORLD MAP REFRESH SYSTEM
// Lightweight polling + delta application
// ============================================================

console.log("[worldMapRefresh] Loaded");

window.worldMapRefresh = {

    intervalId: null,
    refreshMs: 5000, // 5 seconds

    init() {
        console.log("[worldMapRefresh] init");
        if (this.intervalId) clearInterval(this.intervalId);

        this.intervalId = setInterval(() => {
            this.tick();
        }, this.refreshMs);
    },

    async tick() {
        if (!window.worldMapLoader || typeof worldMapLoader.fetchDeltas !== "function") {
            return;
        }

        try {
            const deltas = await worldMapLoader.fetchDeltas();
            if (!deltas) return;
            this.applyDeltas(deltas);
        } catch (err) {
            console.warn("[worldMapRefresh] fetchDeltas failed:", err);
        }
    },

    applyDeltas(deltas) {
        const { updatedSeats, updatedUnits, removedUnits } = deltas;

        // Seats
        if (Array.isArray(updatedSeats) && window.seatPlacement?.updateSeat) {
            updatedSeats.forEach(seat => {
                seatPlacement.updateSeat(seat);
            });
        }

        // Units
        if (Array.isArray(updatedUnits) && window.MapUnits?.updateUnit) {
            updatedUnits.forEach(unit => {
                MapUnits.updateUnit(unit);
            });
        }

        if (Array.isArray(removedUnits) && window.MapUnits?.removeUnit) {
            removedUnits.forEach(id => {
                MapUnits.removeUnit(id);
            });
        }
    }
};
