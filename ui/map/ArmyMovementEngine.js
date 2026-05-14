/* ============================================================
   SHADOWSKINGS — ARMY MOVEMENT ENGINE
   Handles travel time, return time, mission lifecycle
   ============================================================ */

window.ArmyMovementEngine = {

    tickInterval: null,

    init() {
        if (!Array.isArray(GameEngine.state.marches)) {
            GameEngine.state.marches = [];
        }

        // Tick every second
        this.tickInterval = setInterval(() => this.tick(), 1000);
    },

    tick() {
        const marches = GameEngine.state.marches;
        const now = Date.now();

        marches.forEach(march => {
            if (march.status === "traveling" && now >= march.arrivalTime) {
                march.status = "resolving";
                march.resolveTime = now + 2000; // 2s placeholder
            }

            if (march.status === "resolving" && now >= march.resolveTime) {
                march.status = "returning";
            }

            if (march.status === "returning" && now >= march.returnTime) {
                march.status = "completed";
            }
        });

        // Cleanup completed missions
        for (let i = marches.length - 1; i >= 0; i--) {
            if (marches[i].status === "completed") {
                this.returnStacks(marches[i]);
                marches.splice(i, 1);
            }
        }

        if (GameEngine.saveState) GameEngine.saveState();
    },

    returnStacks(march) {
        const army = GameEngine.state.army;

        march.stacks.forEach(st => {
            const existing = army.find(a => a.id === st.id);

            if (existing) {
                existing.quantity += st.quantity;
            } else {
                army.push({
                    id: st.id,
                    name: st.name,
                    quantity: st.quantity,
                    baseName: st.baseName,
                    tier: st.tier,
                    category: st.category,
                    element: st.element,
                    baseStats: st.baseStats,
                    finalStats: st.finalStats,
                    boosts: st.boosts,
                    source: st.source
                });
            }
        });
    }
};
