console.log("[WallsPanel] Loaded");

const WallsPanel = {

    async init() {
        this.container = document.getElementById("walls-buildings-list");
        if (!this.container) {
            console.error("[WallsPanel] Missing #walls-buildings-list");
            return;
        }

        this.renderBuildings();
    },

    renderBuildings() {
        const buildings = CastleEngine.getBuildings();
        this.container.innerHTML = "";

        const wallIds = [
            "walls",
            "ballista_towers",
            "boiling_oil_pots",
            "murder_holes",
            "reinforced_gate",
            "siege_workshop"
        ];

        buildings
            .filter(b => wallIds.includes(b.id))
            .forEach(b => {
                const row = document.createElement("div");
                row.className = "keep-building-entry walls-building-entry";

                row.innerHTML = `
                    <div class="building-header">
                        <div class="building-name">${b.name} (Lv ${b.level})</div>
                        <div class="building-effect">${b.effect}</div>
                    </div>
                    <div class="building-desc">${b.description}</div>
                    <div class="building-meta">
                        <span>Cost: ${b.cost} gold</span>
                        <span>Time: ${b.time}s</span>
                    </div>
                    <div class="building-actions">
                        <button onclick="CastleEngine.queueConstruction('${b.id}')">Upgrade</button>
                    </div>
                `;

                this.container.appendChild(row);
            });
    }
};

window.WallsPanel = WallsPanel;
