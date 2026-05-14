// ===============================================
// SHADOWSKINGS — MAP ACTION BAR (FINAL ARCANE + STASH VERSION)
// ===============================================

console.log("[MapActionBar] Loaded");

const MapActionBar = {
    root: null,
    currentSelection: null,

    init(rootElement) {
        this.root = rootElement;
        this.clear();
        console.log("[MapActionBar] Initialized");
    },

    // ============================================================
    // SELECTION HANDLING
    // ============================================================
    setSelection(selection) {
        console.log("[MapActionBar] setSelection:", selection);

        // ⭐ If stash, preserve EXACT object (worldX/worldY intact)
        if (selection.isStash) {
            this.currentSelection = selection;
            this.render(selection);
            return;
        }

        // Normal seat/tile/kingdom selection
        this.currentSelection = selection;
        this.render(selection);
    },

    // ============================================================
    // AUTO-HIDE FIXED (NO LONGER CLEARS UI)
    // ============================================================
    clear() {
        // ❌ Removed: this.root.innerHTML = "";
        // ❌ Removed: auto-hide behavior
        this.currentSelection = null;
    },

    // ============================================================
    // RENDER UI
    // ============================================================
    render(selection) {
        if (!this.root || !selection) return;

        this.root.innerHTML = "";

        const wrapper = document.createElement("div");
        wrapper.classList.add("mapActionBar-inner");

        // ---------------------------------------------------------
        // INFO BLOCK
        // ---------------------------------------------------------
        const info = document.createElement("div");
        info.classList.add("playerInfoBlock");

        info.innerHTML = `
            <div class="playerInfoLine"><span class="label">Type:</span> ${selection.kind}</div>
            <div class="playerInfoLine"><span class="label">ID:</span> ${selection.id ?? selection.seatId ?? "—"}</div>
            <div class="playerInfoLine"><span class="label">X:</span> ${Math.round(selection.worldX)}</div>
            <div class="playerInfoLine"><span class="label">Y:</span> ${Math.round(selection.worldY)}</div>
        `;

        wrapper.appendChild(info);

        // ---------------------------------------------------------
        // ACTION BUTTON GRID
        // ---------------------------------------------------------
        const grid = document.createElement("div");
        grid.classList.add("actionButtons");

        const buttons = [];

        // ---------------------------------------------------------
        // TELEPORT
        // ---------------------------------------------------------
        buttons.push({
            id: "btnTeleport",
            label: "Teleport",
            onClick: () => {
                console.log("[MapActionBar] Teleport clicked");
                MapActionController.execute("teleport", this.currentSelection);
            }
        });

        // ---------------------------------------------------------
        // ATTACK
        // ---------------------------------------------------------
        buttons.push({
            id: "btnAttack",
            label: "Attack",
            onClick: () => {
                console.log("[MapActionBar] Attack clicked");

                const sel = this.currentSelection;
                if (!sel) return;

                PanelManager.open("tacticalCombatPanel", sel);

                setTimeout(() => {
                    const opsTab = document.getElementById("tac-tab-operations");
                    if (opsTab) opsTab.click();
                }, 50);
            }
        });

        // ---------------------------------------------------------
        // ⭐ SCOUT — FIXED ⭐
        // ---------------------------------------------------------
        buttons.push({
            id: "btnScout",
            label: "Scout",
            onClick: () => {
                console.log("[MapActionBar] Scout clicked");

                const sel = this.currentSelection;
                if (!sel) return;

                const payload = sel.isStash ? sel : sel;

                MapActionController.execute("scout", payload);
            }
        });

        // ---------------------------------------------------------
        // REINFORCE
        // ---------------------------------------------------------
        buttons.push({
            id: "btnReinforce",
            label: "Reinforce",
            onClick: () => {
                console.log("[MapActionBar] Reinforce clicked");
                MapActionController.execute("reinforce", this.currentSelection);
            }
        });

        // ---------------------------------------------------------
        // SABOTAGE
        // ---------------------------------------------------------
        buttons.push({
            id: "btnSabotage",
            label: "Sabotage",
            onClick: () => {
                console.log("[MapActionBar] Sabotage clicked");
                MapActionController.execute("sabotage", this.currentSelection);
            }
        });

        // ---------------------------------------------------------
        // LOOT
        // ---------------------------------------------------------
        buttons.push({
            id: "btnLoot",
            label: "Loot",
            onClick: () => {
                console.log("[MapActionBar] Loot clicked");
                if (window.ThiefEngine?.executeLoot) {
                    ThiefEngine.executeLoot(this.currentSelection);
                } else {
                    console.warn("[MapActionBar] No ThiefEngine.executeLoot() found");
                }
            }
        });

        // ---------------------------------------------------------
        // ARCANE (FINAL VERSION)
        // ---------------------------------------------------------
        buttons.push({
            id: "btnArcane",
            label: "Arcane",
            onClick: () => {
                console.log("[MapActionBar] Arcane clicked");

                const sel = this.currentSelection;
                if (!sel) return;

                PanelManager.open("arcanePanel", sel);
            }
        });

        // ---------------------------------------------------------
        // RENDER BUTTONS
        // ---------------------------------------------------------
        for (const btn of buttons) {
            const el = document.createElement("div");
            el.classList.add("actionButton");
            el.id = btn.id;
            el.textContent = btn.label;
            el.addEventListener("click", btn.onClick);
            grid.appendChild(el);
        }

        wrapper.appendChild(grid);
        this.root.appendChild(wrapper);
    }
};

window.MapActionBar = MapActionBar;
