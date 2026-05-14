console.log("[KeepUpgradesPanel] Loaded");

const KeepUpgradesPanel = {

    async init() {
        this.container = document.getElementById("keep-upgrades-list");
        if (!this.container) {
            console.error("[KeepUpgradesPanel] Missing #keep-upgrades-list");
            return;
        }

        this.renderUpgrades();
    },

    renderUpgrades() {
        const castleBuildings = CastleEngine.getBuildings();
        const mageBuildings = MageTowerEngine.getBuildings();

        this.container.innerHTML = "";

        const all = [
            ...castleBuildings.map(b => ({ ...b, source: "Castle" })),
            ...mageBuildings.map(b => ({ ...b, source: "Mage Tower" }))
        ];

        all.forEach(b => {
            const row = document.createElement("div");
            row.className = "keep-building-entry upgrade-entry";

            const onclick =
                b.source === "Castle"
                    ? `CastleEngine.queueConstruction('${b.id}')`
                    : `MageTowerEngine.queueConstruction('${b.id}')`;

            row.innerHTML = `
                <div class="building-header">
                    <div class="building-name">${b.name} (Lv ${b.level})</div>
                    <div class="building-effect">${b.effect}</div>
                </div>
                <div class="building-desc">${b.description}</div>
                <div class="building-meta">
                    <span>Source: ${b.source}</span>
                    <span>Cost: ${b.cost} gold</span>
                    <span>Time: ${b.time}s</span>
                </div>
                <div class="building-actions">
                    <button onclick="${onclick}">Upgrade</button>
                </div>
            `;

            this.container.appendChild(row);
        });
    }
};

window.KeepUpgradesPanel = KeepUpgradesPanel;
