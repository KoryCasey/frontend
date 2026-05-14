console.log("[JailPanel] Loaded");

const JailPanel = {

    async init() {
        this.container = document.getElementById("jail-prisoner-list");
        if (!this.container) {
            console.error("[JailPanel] Missing #jail-prisoner-list");
            return;
        }

        this.renderPrisoners();
    },

    renderPrisoners() {
        const prisoners = GameEngine.state.player?.prisoners || [];

        this.container.innerHTML = "";

        if (prisoners.length === 0) {
            this.container.innerHTML = `
                <div class="jail-empty">
                    No prisoners currently held in the dungeon.
                </div>
            `;
            return;
        }

        prisoners.forEach(p => {
            const row = document.createElement("div");
            row.className = "jail-entry";

            row.innerHTML = `
                <div class="jail-header">
                    <div class="jail-name">${p.name}</div>
                    <div class="jail-rank">${p.rank || "Unknown"}</div>
                </div>

                <div class="jail-desc">
                    Captured at: ${p.location || "Unknown location"}
                </div>

                <div class="jail-meta">
                    <span>Status: ${p.status || "Detained"}</span>
                    <span>Time Held: ${p.timeHeld || "0h"}</span>
                </div>

                <div class="jail-actions">
                    <button onclick="JailPanel.release('${p.id}')">Release</button>
                    <button onclick="JailPanel.interrogate('${p.id}')">Interrogate</button>
                </div>
            `;

            this.container.appendChild(row);
        });
    },

    release(id) {
        console.log("[JailPanel] Release prisoner:", id);
        EventBus.emit("releasePrisoner", id);
    },

    interrogate(id) {
        console.log("[JailPanel] Interrogate prisoner:", id);
        EventBus.emit("interrogatePrisoner", id);
    }
};

window.JailPanel = JailPanel;
