console.log("[CastlePanel] Loaded");

const CastlePanel = {

    async init() {
        this.container = document.getElementById("castle-buildings-list");
        if (!this.container) {
            console.error("[CastlePanel] Missing #castle-buildings-list");
            return;
        }

        this.renderBuildings();
    },

    renderBuildings() {
        const buildings = CastleEngine.getBuildings();
        this.container.innerHTML = "";

        buildings.forEach(b => {
            const row = document.createElement("div");
            row.className = "keep-building-entry castle-building-entry";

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

window.CastlePanel = CastlePanel;
