// E:\Shadowskings_1.0\ui\keep\keep\keepPanel.js

console.log("[KeepPanel] Loaded");

const KeepPanel = {

    initialized: false,
    currentTab: "overview",
    dynamicContainer: null,

    // ============================================================
    // CLOSE SUPPORT
    // ============================================================
    close() {
        PanelManager.close();
    },

    // ============================================================
    // PANEL ENTRY POINT
    // ============================================================
    async onShow() {
        console.log("[KeepPanel] onShow");

        await CastleEngine.init();
        await MageTowerEngine.init();

        const waitForPlayer = () => {
            if (!GameEngine.state.player) {
                console.warn("[KeepPanel] Waiting for player...");
                return setTimeout(waitForPlayer, 100);
            }

            if (!this.initialized) {
                this.init();
                this.initialized = true;
            }

            this.showTab(this.currentTab);
        };

        waitForPlayer();
    },

    onHide() {},

    // ============================================================
    // INITIALIZATION
    // ============================================================
    init() {
        this.dynamicContainer = document.getElementById("keep-dynamic-container");
        if (!this.dynamicContainer) {
            console.error("[KeepPanel] Missing #keep-dynamic-container");
            return;
        }

        this.bindTabs();
        this.showTab("overview");
    },

    bindTabs() {
        const tabs = document.querySelectorAll(".keep-tab");
        tabs.forEach(tab => {
            tab.addEventListener("click", () => {
                const tabId = tab.getAttribute("data-tab");
                this.showTab(tabId);
            });
        });
    },

    // ============================================================
    // TAB CONTROL
    // ============================================================
    setActiveTab(tabId) {
        const tabs = document.querySelectorAll(".keep-tab");
        tabs.forEach(tab => {
            const id = tab.getAttribute("data-tab");
            if (id === tabId) tab.classList.add("active");
            else tab.classList.remove("active");
        });
        this.currentTab = tabId;
    },

    showTab(tabId) {
        this.setActiveTab(tabId);

        switch (tabId) {
            case "overview": this.renderOverview(); break;
            case "castle": this.renderCastle(); break;
            case "mage": this.renderMageTower(); break;
            case "tower": this.renderTowers(); break;
            case "walls": this.renderWalls(); break;
            case "jail": this.renderJail(); break;
            case "upgrades": this.renderUpgrades(); break;
            default: this.renderOverview(); break;
        }
    },

    // ============================================================
    // OVERVIEW TAB
    // ============================================================
    renderOverview() {
        const castleStats = CastleEngine.getStats();
        const mageStats = MageTowerEngine.getStats();

        this.dynamicContainer.innerHTML = `
            <div class="keep-section">
                <div class="section-header">Stronghold Status</div>
                <div class="section-subheader">
                    Use the tabs above to manage your castle infrastructure, arcane tower, outer defenses,
                    prison, and global upgrades.
                </div>

                <div class="keep-overview-grid">
                    <div class="keep-overview-card">
                        <div class="keep-overview-card-title">Castle</div>
                        <div class="keep-overview-card-text">
                            Core infrastructure, economy, and military support structures.
                        </div>
                        <div class="keep-overview-card-stats">
                            <div>Defense: ${castleStats.defense}</div>
                            <div>Ranged Defense: ${castleStats.rangedDefense}</div>
                            <div>Scout Detection: ${castleStats.scoutDetection}</div>
                        </div>
                        <button class="keep-overview-card-btn" onclick="KeepPanel.showTab('castle')">Open Castle</button>
                    </div>

                    <div class="keep-overview-card">
                        <div class="keep-overview-card-title">Mage Tower</div>
                        <div class="keep-overview-card-text">
                            Arcane research, mana conduits, scrying chambers, and spell infrastructure.
                        </div>
                        <div class="keep-overview-card-stats">
                            <div>Mana Regen: ${mageStats.manaRegen}</div>
                            <div>Spell Power: ${mageStats.spellPower}</div>
                            <div>Research Speed: ${mageStats.researchSpeed}</div>
                        </div>
                        <button class="keep-overview-card-btn" onclick="KeepPanel.showTab('mage')">Open Mage Tower</button>
                    </div>

                    <div class="keep-overview-card">
                        <div class="keep-overview-card-title">Outer Defenses</div>
                        <div class="keep-overview-card-text">
                            Towers, walls, murder holes, and siege countermeasures.
                        </div>
                        <button class="keep-overview-card-btn" onclick="KeepPanel.showTab('walls')">Open Defenses</button>
                    </div>

                    <div class="keep-overview-card">
                        <div class="keep-overview-card-title">Global Upgrades</div>
                        <div class="keep-overview-card-text">
                            Cross‑system improvements affecting both castle and mage tower structures.
                        </div>
                        <button class="keep-overview-card-btn" onclick="KeepPanel.showTab('upgrades')">Open Upgrades</button>
                    </div>
                </div>
            </div>
        `;
    },

    // ============================================================
    // CASTLE TAB
    // ============================================================
    async renderCastle() {
        this.dynamicContainer.innerHTML = `<div id="castle-panel-wrapper"></div>`;

        const res = await fetch("ui/keep/castle/html/castlePanel.html");
        const html = await res.text();
        document.getElementById("castle-panel-wrapper").innerHTML = html;

        if (window.CastlePanel?.init) {
            await CastlePanel.init();
        }
    },

    // ============================================================
    // MAGE TOWER TAB
    // ============================================================
    async renderMageTower() {
        this.dynamicContainer.innerHTML = `<div id="mage-tower-panel-wrapper"></div>`;

        const res = await fetch("ui/keep/mageTower/html/mageTowerPanel.html");
        const html = await res.text();
        document.getElementById("mage-tower-panel-wrapper").innerHTML = html;

        if (window.MageTowerPanel?.init) {
            await MageTowerPanel.init();
        }
    },

    // ============================================================
    // TOWERS TAB
    // ============================================================
    async renderTowers() {
        this.dynamicContainer.innerHTML = `<div id="tower-panel-wrapper"></div>`;

        const res = await fetch("ui/keep/tower/html/towerPanel.html");
        const html = await res.text();
        document.getElementById("tower-panel-wrapper").innerHTML = html;

        if (window.TowerPanel?.init) {
            await TowerPanel.init();
        }
    },

    // ============================================================
    // WALLS TAB
    // ============================================================
    async renderWalls() {
        this.dynamicContainer.innerHTML = `<div id="walls-panel-wrapper"></div>`;

        const res = await fetch("ui/keep/Walls/html/wallsPanel.html");
        const html = await res.text();
        document.getElementById("walls-panel-wrapper").innerHTML = html;

        if (window.WallsPanel?.init) {
            await WallsPanel.init();
        }
    },

    // ============================================================
    // JAIL TAB
    // ============================================================
    renderJail() {
        this.dynamicContainer.innerHTML = `
            <div class="keep-section">
                <div class="section-header">Jail</div>
                <div class="section-subheader">
                    Opens the dedicated Jail panel.
                </div>
                <button class="keep-overview-card-btn" onclick="PanelManager.show('jailPanel')">
                    Open Jail Panel
                </button>
            </div>
        `;
    },

    // ============================================================
    // UPGRADES TAB
    // ============================================================
    async renderUpgrades() {
        this.dynamicContainer.innerHTML = `<div id="keep-upgrades-panel-wrapper"></div>`;

        const res = await fetch("ui/keep/upgrades/html/keepUpgradesPanel.html");
        const html = await res.text();
        document.getElementById("keep-upgrades-panel-wrapper").innerHTML = html;

        if (window.KeepUpgradesPanel?.init) {
            await KeepUpgradesPanel.init();
        }
    }
};

// ============================================================
// REGISTER PANEL
// ============================================================
PanelManager.registerPanel("keepPanel", KeepPanel);
window.KeepPanel = KeepPanel;
