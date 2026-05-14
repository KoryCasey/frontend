// E:\Shadowskings_1.0\ui\factions\factionsPanel.js

console.log("[FactionsPanel] Loaded");

const FactionsPanel = {

    initialized: false,
    currentTab: "overview",
    dynamicContainer: null,

    // ============================================================
    // PANEL ENTRY POINT
    // ============================================================
    async onShow() {
        console.log("[FactionsPanel] onShow");

        await FactionEngine.init();
        await HouseEngine.init();

        const waitForPlayer = () => {
            if (!GameEngine.state.player) {
                console.warn("[FactionsPanel] Waiting for player...");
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
        this.dynamicContainer = document.getElementById("faction-dynamic-container");
        if (!this.dynamicContainer) {
            console.error("[FactionsPanel] Missing #faction-dynamic-container");
            return;
        }

        this.bindTabs();

        // ⭐ CLOSE BUTTON (TOP RIGHT)
        const closeBtn = document.getElementById("factions-close-btn");
        if (closeBtn) {
            closeBtn.addEventListener("click", () => {
                PanelManager.close();   // ✔ Correct method for your sandbox
            });
        }

        this.showTab("overview");
    },

    bindTabs() {
        const tabs = document.querySelectorAll(".faction-tab");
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
        const tabs = document.querySelectorAll(".faction-tab");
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
            case "communication": this.renderCommunication(); break;
            case "manage": this.renderManageFaction(); break;
            case "elections": this.renderElections(); break;
            case "house": this.renderHouse(); break;
            case "diplomacy": this.renderDiplomacy(); break;
            case "warlord": this.renderWarlord(); break;
            case "create": this.renderCreateFaction(); break;
            default: this.renderOverview(); break;
        }
    },

    // ============================================================
    // CREATE FACTION TAB
    // ============================================================
    renderCreateFaction() {
        this.dynamicContainer.innerHTML = `<div id="create-faction-panel"></div>`;

        fetch("ui/factions/html/createFactionPanel.html")
            .then(res => res.text())
            .then(html => {
                document.getElementById("create-faction-panel").innerHTML = html;

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        if (window.CreateFactionPanel?.init) {
                            window.CreateFactionPanel.init();
                        }
                    });
                });
            })
            .catch(err => console.error("[FactionsPanel] Failed to load createFactionPanel.html", err));
    },

    // ============================================================
    // OVERVIEW TAB
    // ============================================================
    renderOverview() {
        this.dynamicContainer.innerHTML = `
            <div class="faction-section">
                <div class="section-header">Houses</div>
                <div id="houses-overview-list"></div>
            </div>
        `;

        if (window.HousesOverview?.init) {
            HousesOverview.init();
        }
    },

    // ============================================================
    // COMMUNICATION TAB
    // ============================================================
    renderCommunication() {
        this.dynamicContainer.innerHTML = `
            <div class="faction-section">
                <div class="section-header">Communication Hub</div>

                <div class="comm-buttons">
                    <button class="comm-btn" onclick="PanelManager.showPopup('factionChatPanel')">
                        Faction Chat
                    </button>
                    <button class="comm-btn" onclick="PanelManager.showPopup('officerChatPanel')">
                        Officer Chat
                    </button>
                    <button class="comm-btn" onclick="PanelManager.showPopup('houseChatPanel')">
                        House Chat
                    </button>
                    <button class="comm-btn" onclick="PanelManager.showPopup('diplomacyChatPanel')">
                        Diplomacy Chat
                    </button>
                </div>
            </div>
        `;
    },

    // ============================================================
    // MANAGEMENT TAB
    // ============================================================
    async renderManageFaction() {
        this.dynamicContainer.innerHTML = `<div id="manage-faction-wrapper"></div>`;

        const res = await fetch("ui/factions/html/manageFactionPanel.html");
        const html = await res.text();
        document.getElementById("manage-faction-wrapper").innerHTML = html;

        if (window.ManageFactionPanel?.init) {
            await ManageFactionPanel.init();
        }
    },

    // ============================================================
    // ELECTIONS TAB
    // ============================================================
    renderElections() {
        this.dynamicContainer.innerHTML = `
            <div class="faction-section">
                <div class="section-header">Faction Elections</div>

                <div class="comm-buttons">
                    <button class="comm-btn" onclick="PanelManager.show('officerGeneralPanel')">General Election</button>
                    <button class="comm-btn" onclick="PanelManager.show('generalMarshalPanel')">Marshal Election</button>
                    <button class="comm-btn" onclick="PanelManager.show('marshalWarlordPanel')">Warlord Election</button>
                </div>
            </div>
        `;
    },

    // ============================================================
    // HOUSE TAB
    // ============================================================
    renderHouse() {
        if (!GameEngine.state.player?.factionId) {
            this.dynamicContainer.innerHTML = `
                <div class="faction-section">
                    <div class="section-header">Your House</div>
                    <p>Your faction data is not loaded yet.</p>
                </div>
            `;
            return;
        }

        const faction = FactionEngine.getFaction(GameEngine.state.player.factionId);

        if (!faction) {
            this.dynamicContainer.innerHTML = `
                <div class="faction-section">
                    <div class="section-header">Your House</div>
                    <p>You are not in a faction.</p>
                </div>
            `;
            return;
        }

        if (!faction.houseId) {
            this.dynamicContainer.innerHTML = `
                <div class="faction-section">
                    <div class="section-header">Your House</div>
                    <p>Your faction is currently independent.</p>
                </div>
            `;
            return;
        }

        const house = HouseEngine.getHouseById(faction.houseId);

        if (!house) {
            this.dynamicContainer.innerHTML = `
                <div class="faction-section">
                    <div class="section-header">Your House</div>
                    <p>House data not found.</p>
                </div>
            `;
            return;
        }

        this.dynamicContainer.innerHTML = `
            <div class="faction-section">
                <div class="section-header">Your House</div>

                <div class="house-bar">
                    <img src="${house.sigil}">
                    <div class="house-name">${house.name}</div>
                </div>

                <div class="section-header" style="margin-top:20px;">Generals</div>
                <div id="house-generals"></div>

                <div class="section-header" style="margin-top:20px;">Marshal</div>
                <div id="house-marshal"></div>
            </div>
        `;

        const genList = document.getElementById("house-generals");
        const generals = HouseEngine.getGenerals(house.id);

        generals.forEach(g => {
            const row = document.createElement("div");
            row.className = "house-faction";
            row.textContent = g;
            genList.appendChild(row);
        });

        const marshalBox = document.getElementById("house-marshal");
        const marshal = HouseEngine.getMarshal(house.id);
        marshalBox.textContent = marshal || "None";
    },

    // ============================================================
    // DIPLOMACY TAB
    // ============================================================
    renderDiplomacy() {
        this.dynamicContainer.innerHTML = `
            <div class="faction-section">
                <div class="section-header">Diplomatic Relations</div>
                <div id="diplomacy-list"></div>
            </div>
        `;

        const list = document.getElementById("diplomacy-list");
        const diplomacy = FactionEngine.getDiplomacy();

        diplomacy.forEach(entry => {
            const row = document.createElement("div");
            row.className = "house-bar";

            const name = document.createElement("div");
            name.className = "house-name";
            name.textContent = `${entry.factionA} ↔ ${entry.factionB}`;
            row.appendChild(name);

            const status = document.createElement("div");
            status.className = "house-faction";
            status.textContent = entry.relation;
            row.appendChild(status);

            list.appendChild(row);
        });
    },

    // ============================================================
    // WARLORD TAB
    // ============================================================
    renderWarlord() {
        this.dynamicContainer.innerHTML = `
            <div class="faction-section">
                <div class="section-header">Warlord Command</div>

                <div id="warlord-info"></div>

                <div class="section-header" style="margin-top:20px;">Marshals</div>
                <div id="marshal-list"></div>
            </div>
        `;

        const warlordInfo = document.getElementById("warlord-info");
        const marshalList = document.getElementById("marshal-list");

        const warlord = WarlordEngine.getWarlord();
        warlordInfo.textContent = warlord ? `Warlord: ${warlord}` : "No Warlord elected";

        const marshals = WarlordEngine.getMarshals();
        marshals.forEach(m => {
            const row = document.createElement("div");
            row.className = "house-faction";
            row.textContent = m;
            marshalList.appendChild(row);
        });
    }
};

// ============================================================
// REGISTER PANEL
// ============================================================
PanelManager.registerPanel("factionsPanel", FactionsPanel);
window.FactionsPanel = FactionsPanel;
