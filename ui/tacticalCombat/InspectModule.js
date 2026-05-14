// ============================================================
// SHADOWSKINGS — INSPECT MODULE
// Shadowmere Theme — Dedicated Inspect Tab (Inspect: C)
// ============================================================

const InspectModule = {
    activeTroopId: null,

    // ------------------------------------------------------------
    // Render Inspect Tab
    // ------------------------------------------------------------
    render() {
        const container = document.getElementById("tac-inspect-content");
        if (!container) return;

        if (!this.activeTroopId) {
            container.innerHTML = `
                <div class="tac-inspect-placeholder">
                    Select a troop from the Troops tab to inspect.
                </div>
            `;
            return;
        }

        const player = GameEngine.state.player;
        const raceKey = (typeof player.race === "string"
            ? player.race
            : player.race?.id || player.race?.key || ""
        ).toLowerCase();

        const troop = window._SK_GENERATED_TROOPS?.[raceKey]?.[this.activeTroopId];
        if (!troop) return;

        container.innerHTML = `
            <div class="tac-inspect-header">${troop.name}</div>
            <div class="tac-inspect-tier">${troop.tier.toUpperCase()}</div>

            <div class="tac-inspect-section">
                <div class="tac-inspect-label">Category</div>
                <div class="tac-inspect-value">${troop.category}</div>
            </div>

            <div class="tac-inspect-section">
                <div class="tac-inspect-label">Element</div>
                <div class="tac-inspect-value">${troop.element || "Neutral"}</div>
            </div>

            <div class="tac-inspect-section">
                <div class="tac-inspect-label">Lore</div>
                <div class="tac-inspect-lore">${troop.lore || "No lore available."}</div>
            </div>

            <div class="tac-inspect-stats-block">
                <div class="tac-inspect-stat">ATK: ${troop.baseStats.attack}</div>
                <div class="tac-inspect-stat">DEF: ${troop.baseStats.defense}</div>
                <div class="tac-inspect-stat">SPD: ${troop.baseStats.speed}</div>
                <div class="tac-inspect-stat">MAG: ${troop.baseStats.magicPower}</div>
                <div class="tac-inspect-stat">MOR: ${troop.baseStats.morale}</div>
            </div>

            <div class="tac-inspect-costs">
                <div class="tac-inspect-cost">Gold: ${Math.round(troop.trainCost.gold)}</div>
                <div class="tac-inspect-cost">Mana: ${Math.round(troop.trainCost.mana)}</div>
            </div>
        `;
    },

    // ------------------------------------------------------------
    // Called when clicking Inspect on a troop card
    // ------------------------------------------------------------
    open(troopId) {
        this.activeTroopId = troopId;
    }
};

window.InspectModule = InspectModule;
