// =======================================================
// SHADOWSKINGS — SPIRAL MAP COORDINATES (RESTORED VERSION)
// =======================================================

window.MapSpiralCoordinates = {

    totalSlots: 5000,

    // Original working values from your last project
    angleStep: 0.065,
    radiusStep: 0.085,

    getSlotPosition(slot) {
        if (slot < 1 || slot > this.totalSlots) {
            return { x: 0, y: 0 };
        }

        const angle = slot * this.angleStep;
        const radius = slot * this.radiusStep;

        return {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        };
    }
};
