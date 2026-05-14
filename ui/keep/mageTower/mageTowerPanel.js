console.log("[MageTowerPanel] Loaded");

const MageTowerPanel = {

    async init() {
        this.container = document.getElementById("mage-tower-buildings-list");
        if (!this.container) {
            console.error("[MageTowerPanel] Missing #mage-tower-buildings-list");
            return;
        }

        this.renderBuildings();
    },

    renderBuildings() {
        const buildings = MageTowerEngine.getBuildings();
        this.container.innerHTML = "";

        buildings.forEach(b => {
            const row = document.createElement("div");
            row.className = "keep-building-entry mage-building-entry";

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
                    <button onclick="MageTowerEngine.queueConstruction('${b.id}')">Upgrade</button>
                </div>
            `;

            this.container.appendChild(row);
        });
    }
};

window.MageTowerPanel = MageTowerPanel;
