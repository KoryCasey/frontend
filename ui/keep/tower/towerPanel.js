console.log("[TowerPanel] Loaded");

const TowerPanel = {

    async init() {
        this.container = document.getElementById("tower-buildings-list");
        if (!this.container) {
            console.error("[TowerPanel] Missing #tower-buildings-list");
            return;
        }

        this.renderBuildings();
    },

    renderBuildings() {
        const buildings = CastleEngine.getBuildings();
        this.container.innerHTML = "";

        const towerIds = [
            "guard_tower",
            "watch_post",
            "scout_tower",
            "archer_perches",
            "signal_fires"
        ];

        buildings
            .filter(b => towerIds.includes(b.id))
            .forEach(b => {
                const row = document.createElement("div");
                row.className = "keep-building-entry tower-building-entry";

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

window.TowerPanel = TowerPanel;
