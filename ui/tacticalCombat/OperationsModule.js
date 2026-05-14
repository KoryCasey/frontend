/* ============================================================
   SHADOWSKINGS — OPERATIONS MODULE (RACES + HEROES + AGENTS)
   ============================================================ */

window.OperationsModule = {

    troopListEl: null,
    assignmentEl: null,

    selectedStacks: [],
    missionData: {
        target: "",
        missionType: "raid"
    },

    /* ============================================================
       HARD‑CODED PORTRAIT MAP (NO MORE GUESSING)
       ============================================================ */
    HERO_PORTRAITS: {
        ardyn: "assets/portraits/heroes/ardyn.png",
        kael: "assets/portraits/heroes/kael.png",
        uncrowned: "assets/portraits/heroes/uncrowned.png"
    },

    init({ troopListEl, assignmentEl }) {
        this.troopListEl = troopListEl;
        this.assignmentEl = assignmentEl;

        this.rebuildArmy();
        this.renderTroopList();
    },

    refresh() {
        this.rebuildArmy();
        this.renderTroopList();
    },

    /* ============================================================
       BUILD ARMY FROM PLAYER + HERO ENGINE
       ============================================================ */
    rebuildArmy() {
        const player = GameEngine.state.player;
        if (!player) {
            GameEngine.state.army = [];
            return;
        }

        const army = [];

        /* -----------------------------
           HEROES (from HeroesDashboard)
           ----------------------------- */
        const heroList = HeroesDashboardEngine.heroes || [];

        heroList.forEach(hero => {
            if (hero.busy) return;

            const stats = HeroesDashboardEngine.getHeroStats(hero.id);

            army.push({
                id: "hero_" + hero.id,
                name: hero.name,

                // ⭐ HARD‑CODED PORTRAIT
                portrait: this.HERO_PORTRAITS[hero.id],

                quantity: 1,
                category: "Hero",
                element: "none",
                tier: 1,
                baseStats: stats,
                finalStats: stats
            });
        });

        /* -----------------------------
           TROOPS
           ----------------------------- */
        if (Array.isArray(player.troops)) {
            player.troops.forEach(t => {
                const qty = t.quantity ?? t.amount ?? t.count ?? 0;
                if (!qty || qty <= 0) return;

                army.push({
                    id: t.id,
                    name: t.name,
                    quantity: qty,
                    category: t.category || t.type || "Troop",
                    element: t.element || "none",
                    tier: t.tier || t.level || 1,
                    baseStats: t.baseStats || {},
                    finalStats: t.finalStats || t.baseStats || {}
                });
            });
        }

        GameEngine.state.army = army;
    },

    /* ============================================================
       SET TARGET FROM MAP
       ============================================================ */
    setTargetFromMap(selection) {
        if (!selection) return;
        const x = Math.round(selection.worldX || 0);
        const y = Math.round(selection.worldY || 0);
        this.missionData.target = `${x},${y}`;

        if (this.assignmentEl) {
            const input = this.assignmentEl.querySelector("#ops-target-input");
            if (input) input.value = this.missionData.target;
        }
    },

    /* ============================================================
       LEFT SIDE — TROOP LIST
       ============================================================ */
    renderTroopList() {
        const army = GameEngine.state.army || [];

        if (!army.length) {
            this.troopListEl.innerHTML = `
                <div class="deployment-empty">
                    No trained stacks available.
                </div>
            `;
            this.renderEmptyAssignment();
            return;
        }

        const heroes = army.filter(s => s.category === "Hero");
        const agents = army.filter(s =>
            s.category === "agent" ||
            s.category === "Thief" ||
            s.category === "Saboteur"
        );
        const regular = army.filter(s => !heroes.includes(s) && !agents.includes(s));

        let html = `
            <div class="ops-controls">
                <button id="ops-select-all" class="deployment-select-all-btn">
                    Select All
                </button>
            </div>
        `;

        const section = (title, list) => {
            if (!list.length) return "";
            return `
                <div class="deployment-section">
                    <div class="deployment-section-header">${title}</div>
                    ${list.map(st => `
                        <div class="deployment-troop-item">
                            <input type="checkbox" data-ops-select="${st.id}">
                            <div class="deployment-troop-name">${st.name}</div>
                            <div class="deployment-troop-meta">
                                ${st.category} • Tier ${st.tier}
                            </div>
                            <div class="deployment-troop-qty">
                                Qty: ${st.quantity}
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        };

        html += section("Heroes", heroes);
        html += section("Race Troops", regular);
        html += section("Agents (Thieves & Saboteurs)", agents);

        this.troopListEl.innerHTML = html;

        const updateSelection = () => {
            const checked = Array.from(this.troopListEl.querySelectorAll("[data-ops-select]:checked"));
            this.selectedStacks = checked
                .map(cb => army.find(s => s.id === cb.dataset.opsSelect))
                .filter(Boolean);
            this.renderAssignment();
        };

        this.troopListEl.querySelectorAll("[data-ops-select]").forEach(cb => {
            cb.addEventListener("change", updateSelection);
        });

        const selectAllBtn = this.troopListEl.querySelector("#ops-select-all");
        if (selectAllBtn) {
            selectAllBtn.addEventListener("click", () => {
                this.troopListEl.querySelectorAll("[data-ops-select]").forEach(cb => {
                    cb.checked = true;
                });
                updateSelection();
            });
        }

        this.renderAssignment();
    },

    /* ============================================================
       RIGHT SIDE — ASSIGNMENT PANEL
       ============================================================ */
    renderEmptyAssignment() {
        this.assignmentEl.innerHTML = `
            <div class="deployment-assignment-empty">
                Select one or more stacks on the left to prepare a mission.
            </div>
        `;
    },

    renderAssignment() {
        if (!this.selectedStacks.length) {
            this.renderEmptyAssignment();
            return;
        }

        this.assignmentEl.innerHTML = `
            <div class="deployment-assignment-header">
                <h3>Selected Stacks (${this.selectedStacks.length})</h3>
            </div>

            <div id="ops-stack-list"></div>

            <div class="deployment-field-row">
                <label>Target kingdom</label>
                <input type="text" id="ops-target-input" class="deployment-input" value="${this.missionData.target}">
            </div>

            <div class="deployment-field-row">
                <label>Mission type</label>
                <select id="ops-type-select" class="deployment-input">
                    <option value="raid">Raid</option>
                    <option value="support">Support</option>
                    <option value="siege">Siege</option>
                    <option value="scout">Scout</option>
                </select>
            </div>

            <button id="ops-send-btn" class="deployment-send-btn">
                Send Selected
            </button>
        `;

        const listEl = document.getElementById("ops-stack-list");
        listEl.innerHTML = this.selectedStacks.map(st => `
            <div class="ops-stack-block">
                <h4>${st.name}</h4>
                <div>Available: ${st.quantity}</div>
                <label>Quantity to send:</label>
                <input type="number"
                       min="1"
                       max="${st.quantity}"
                       data-ops-qty="${st.id}"
                       value="${st.quantity}">
            </div>
        `).join("");

        const targetInput = document.getElementById("ops-target-input");
        if (targetInput) {
            targetInput.addEventListener("input", e => {
                this.missionData.target = e.target.value;
            });
        }

        const typeSelect = document.getElementById("ops-type-select");
        if (typeSelect) {
            typeSelect.value = this.missionData.missionType;
            typeSelect.addEventListener("change", e => {
                this.missionData.missionType = e.target.value;
            });
        }

        const sendBtn = document.getElementById("ops-send-btn");
        if (sendBtn) {
            sendBtn.addEventListener("click", () => {
                this.handleSendSelected();
            });
        }
    },

    /* ============================================================
       SEND SELECTED
       ============================================================ */
    handleSendSelected() {
        const target = this.missionData.target.trim();
        if (!target) {
            return this.showMessage("You must specify a target kingdom.");
        }

        const army = GameEngine.state.army || [];
        const qtyInputs = document.querySelectorAll("[data-ops-qty]");
        const missionStacks = [];

        qtyInputs.forEach(input => {
            const id = input.dataset.opsQty;
            const qty = parseInt(input.value, 10);
            const stack = army.find(s => s.id === id);

            if (!stack || !qty || qty <= 0 || qty > stack.quantity) return;

            missionStacks.push({
                id: stack.id,
                name: stack.name,
                portrait: stack.portrait,   // ⭐ portrait carried into mission
                quantity: qty,
                category: stack.category,
                tier: stack.tier,
                finalStats: stack.finalStats
            });

            stack.quantity -= qty;
        });

        if (!missionStacks.length) {
            return this.showMessage("No valid quantities selected.");
        }

        for (let i = army.length - 1; i >= 0; i--) {
            if (army[i].quantity <= 0) army.splice(i, 1);
        }

        const missionType = this.missionData.missionType;

        let unitKind = "attack";
        if (missionStacks.some(s => s.category === "Thief" || s.category === "agent")) {
            unitKind = "thief";
        } else if (missionStacks.some(s => s.category === "Saboteur")) {
            unitKind = "sabotage";
        }

        const heroStack = missionStacks.find(s => s.category === "Hero");
        const selection = {
            target,
            stacks: missionStacks,
            missionType
        };

        /* ============================================================
           ⭐ HARD‑CODED HERO PORTRAIT + NAME
           ============================================================ */
        if (heroStack) {
            const heroId = heroStack.id.replace("hero_", "");

            const hero = HeroesDashboardEngine.getHero(heroId);

            selection.heroName = hero?.name || heroId;
            selection.heroPortrait = this.HERO_PORTRAITS[heroId];

            if (hero) {
                hero.busy = true;
            }
        }

        if (window.MapUnits && typeof MapUnits.spawnMission === "function") {
            try {
                MapUnits.spawnMission(unitKind, selection);
            } catch (e) {
                console.warn("[OperationsModule] MapUnits.spawnMission failed:", e);
            }
        }

        this.showMessage("Mission dispatched.");

        let savedCamera = null;
        if (window.worldMapState?.camera) {
            savedCamera = {
                x: worldMapState.camera.x,
                y: worldMapState.camera.y,
                zoom: worldMapState.camera.zoom
            };
        }

        window.__lastSavedCamera = savedCamera;

        if (window.worldMapRefresh?.refresh) {
            worldMapRefresh.refresh();
        }

        if (window.mapEngine) {
            mapEngine.isInitialized = false;
        }

        if (window.Overlay) {
            Overlay.close();
        }

        setTimeout(() => {
            Overlay.open("mapOverlay");
        }, 50);

        this.selectedStacks = [];
        this.renderTroopList();
        this.renderEmptyAssignment();
    },

    /* ============================================================
       UTIL
       ============================================================ */
    showMessage(msg) {
        if (window.UI?.showNotification) {
            UI.showNotification(msg);
        } else {
            console.log("[OperationsModule]", msg);
        }
    }
};
