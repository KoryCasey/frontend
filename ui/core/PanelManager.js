// ============================================================
// SHADOWSKINGS — PANEL MANAGER (CLEAN + QUIET + MAP‑SAFE VERSION)
// ============================================================

console.log("[PanelManager] Loaded");

const PanelManager = {

    currentPanel: null,
    panels: {},
    panelPaths: {},
    ready: false,
    panelHistory: [],

    // ---------------------------------------------------------
    // INITIALIZE PANEL MANAGER (GUARDED)
    // ---------------------------------------------------------
    async init() {

        if (this.ready) {
            console.warn("[PanelManager] init() called again — ignored.");
            return;
        }

        console.log("[PanelManager] Initializing...");

        try {
            const res = await fetch("ui/core/panels.json");
            if (!res.ok) throw new Error("Failed to load panels.json");

            this.panelPaths = await res.json();
            this.ready = true;

            console.log("[PanelManager] panels.json loaded:", this.panelPaths);

            // Popup layer
            if (!document.getElementById("popup-layer")) {
                const div = document.createElement("div");
                div.id = "popup-layer";
                div.style.position = "fixed";
                div.style.top = "0";
                div.style.left = "0";
                div.style.width = "100%";
                div.style.height = "100%";
                div.style.pointerEvents = "none";
                div.style.zIndex = "9999";
                document.body.appendChild(div);
            }

        } catch (err) {
            console.error("[PanelManager] ERROR loading panels.json:", err);
        }
    },

    // ---------------------------------------------------------
    // REGISTER PANEL JS OBJECT
    // ---------------------------------------------------------
    registerPanel(name, obj) {
        console.log(`[PanelManager] Registered panel: ${name}`);
        this.panels[name] = obj;
        window[name] = obj;
    },

    // ---------------------------------------------------------
    // INTERNAL: HIDE MAP OVERLAY
    // ---------------------------------------------------------
    hideMapOverlay() {
        const overlay = document.getElementById("mapOverlay");
        if (overlay) overlay.style.display = "none";
    },

    // ---------------------------------------------------------
    // INTERNAL: SHOW MAP OVERLAY
    // ---------------------------------------------------------
    showMapOverlay() {
        const overlay = document.getElementById("mapOverlay");
        if (overlay) overlay.style.display = "block";
    },

    // ---------------------------------------------------------
    // CHAT PANELS ARE ALWAYS POPUPS
    // ---------------------------------------------------------
    isChatPanel(name) {
        return name.endsWith("ChatPanel");
    },

    // ---------------------------------------------------------
    // UNIVERSAL OPEN() — FULL PAYLOAD SUPPORT
    // ---------------------------------------------------------
    open(panelName, payload = null) {

        if (
            this.currentPanel &&
            this.currentPanel !== panelName &&
            panelName !== "tacticalCombatPanel" &&
            panelName !== "arcanePanel"
        ) {
            this.panelHistory.push(this.currentPanel);
        }

        window.__panelPayload   = payload;
        window.currentSelection = payload;
        window.selectedTile     = payload;
        window.targetPayload    = payload;

        if (this.isChatPanel(panelName)) {
            return this.showPopup(panelName, payload);
        }

        return this.show(panelName, payload);
    },

    // ---------------------------------------------------------
    // SHOW FULL PANEL
    // ---------------------------------------------------------
    async show(panelName, payload = null) {

        if (this.isChatPanel(panelName)) {
            console.warn(`[PanelManager] Ignoring auto-load of chat panel: ${panelName}`);
            return;
        }

        if (!this.ready) {
            await new Promise(resolve => setTimeout(resolve, 50));
            return this.show(panelName, payload);
        }

        let entry = this.panelPaths[panelName];
        if (!entry) {
            console.error(`[PanelManager] No entry for panel: ${panelName}`);
            return;
        }

        const htmlPath = typeof entry === "string" ? entry : entry.html || entry.path;

        console.log(`[PanelManager] Loading panel: ${panelName} (${htmlPath})`);

        const res = await fetch(htmlPath);
        if (!res.ok) {
            console.error(`[PanelManager] Failed to load panel HTML: ${htmlPath}`);
            return;
        }

        const html = await res.text();

        // Hide map overlay when switching away
        this.hideMapOverlay();

        const app = document.getElementById("app");
        app.innerHTML = html;

        await new Promise(resolve => requestAnimationFrame(resolve));

        const panelObj = this.panels[panelName] || window[panelName];
        const finalPayload = payload || window.__panelPayload;

        if (panelObj?.init) {
            try { panelObj.init(finalPayload); } catch (err) {
                console.error(`[PanelManager] ERROR initializing panel ${panelName}:`, err);
            }
        }

        if (panelObj?.onShow) {
            try { panelObj.onShow(finalPayload); } catch (err) {
                console.error(`[PanelManager] ERROR in onShow for ${panelName}:`, err);
            }
        }

        if (panelObj?.onOpen) {
            try { panelObj.onOpen(finalPayload); } catch (err) {
                console.error(`[PanelManager] ERROR in onOpen for ${panelName}:`, err);
            }
        }

        // ⭐ MAP FIX: Reinitialize map overlay when returning to thronePanel
        if (panelName === "thronePanel" && window.mapOverlay?.onShow) {
            try { mapOverlay.onShow(); } catch (err) {
                console.error("[PanelManager] Failed to run mapOverlay.onShow():", err);
            }
        }

        this.currentPanel = panelName;
    },

    // ---------------------------------------------------------
    // POPUP LOADER
    // ---------------------------------------------------------
    async showPopup(panelName, payload = null) {
        const panelObj = this.panels[panelName];
        if (!panelObj) {
            console.error(`[PanelManager] Popup panel not registered: ${panelName}`);
            return;
        }

        const htmlPath = panelObj.htmlPath;
        if (!htmlPath) {
            console.error(`[PanelManager] Popup panel missing htmlPath: ${panelName}`);
            return;
        }

        console.log(`[PanelManager] Loading popup: ${panelName} (${htmlPath})`);

        const res = await fetch(htmlPath);
        if (!res.ok) {
            console.error(`[PanelManager] Failed to load popup HTML: ${htmlPath}`);
            return;
        }

        const html = await res.text();

        const popupLayer = document.getElementById("popup-layer");

        const wrapper = document.createElement("div");
        wrapper.classList.add("popup-wrapper");
        wrapper.style.pointerEvents = "auto";
        wrapper.dataset.panel = panelName;
        wrapper.innerHTML = html;

        popupLayer.appendChild(wrapper);

        await new Promise(resolve => requestAnimationFrame(resolve));

        const finalPayload = payload || window.__panelPayload;

        if (panelObj.onShow) {
            try { panelObj.onShow(finalPayload); } catch (err) {
                console.error(`[PanelManager] ERROR in popup onShow for ${panelName}:`, err);
            }
        }

        if (panelObj.onOpen) {
            try { panelObj.onOpen(finalPayload); } catch (err) {
                console.error(`[PanelManager] ERROR in popup onOpen for ${panelName}:`, err);
            }
        }
    },

    // ---------------------------------------------------------
    // CLOSE MAIN PANEL (MAP‑SAFE VERSION)
    // ---------------------------------------------------------
    close() {
        const closing = this.currentPanel;

        const app = document.getElementById("app");
        if (app) app.innerHTML = "";

        console.log("[PanelManager] Panel closed:", closing);

        // ⭐ MAP FIX: Always restore map overlay when closing
        if (window.mapOverlay?.onShow) {
            try { mapOverlay.onShow(); } catch (err) {
                console.error("[PanelManager] Failed to restore map overlay:", err);
            }
        }

        // If nothing was open, force thronePanel
        if (!closing) {
            console.log("[PanelManager] No active panel — forcing thronePanel");
            this.currentPanel = "thronePanel";
            this.show("thronePanel");
            return;
        }

        this.currentPanel = null;

        const last = this.panelHistory.pop();
        if (last) {
            console.log("[PanelManager] Returning to previous panel:", last);
            this.show(last);
            return;
        }

        console.log("[PanelManager] No history — loading thronePanel");
        this.show("thronePanel");
    }
};

window.PanelManager = PanelManager;

// ============================================================
// AUTO‑REGISTER PANELS
// ============================================================
window.addEventListener("DOMContentLoaded", () => {

    if (!PanelManager.ready) {
        PanelManager.init();
    }

    const autoPanels = [
        "shadowNetworkPanel",
        "arcanePanel",
        "researchPanel",
        "officerGeneralPanel",
        "generalMarshalPanel",
        "marshalWarlordPanel",
        "reportsPanel",
        "heroesPanel",
        "inventoryPanel",
        "armiesPanel",
        "questsPanel",
        "marketPanel",
        "marketListingsPanel",
        "kingdomsPanel",
        "keepPanel",
        "castlePanel",
        "towerPanel",
        "mageTowerPanel",
        "wallsPanel",
        "keepUpgradesPanel",
        "jailPanel",
        "tacticalCombatPanel",
        "factionsPanel",
        "createFactionPanel",
        "combatHub",
        "teleportPanel"
    ];

    autoPanels.forEach(name => {
        if (window[name]) {
            PanelManager.registerPanel(name, window[name]);
        }
    });

});

// ============================================================
// CLEAN RUNTIME DEBUGGER (QUIET + SMART + DEBOUNCED)
// ============================================================

window.WiringDebugger = {
    lastInventoryCount: null,
    lastCombatState: null,

    tick() {
        this.checkPanelBindings();
        this.checkCombatFlow();
        this.checkInventorySync();
    },

    // --------------------------------------------------------
    // PANEL → UI BINDING CHECK (DEBOUNCED)
    // --------------------------------------------------------
    checkPanelBindings() {
        const p = PanelManager.currentPanel;
        if (!p) return;

        // Debounce to avoid race condition
        setTimeout(() => {
            if (PanelManager.currentPanel === p && !PanelManager.panels[p]) {
                console.warn(`⚠ Panel '${p}' opened but not registered`);
            }
        }, 200);
    },

    // --------------------------------------------------------
    // COMBAT → REWARD FLOW CHECK
    // --------------------------------------------------------
    checkCombatFlow() {
        const combat = window.questCombatEngine;
        if (!combat) return;

        const state = (combat.enemy?.hp <= 0) ? "victory" :
                      (combat.hero?.hp <= 0) ? "defeat" : "ongoing";

        if (state !== this.lastCombatState) {
            this.lastCombatState = state;

            if (state === "victory" && !combat.ui?.onVictory) {
                console.error("❌ Combat ended but ui.onVictory() is missing");
            }
        }
    },

    // --------------------------------------------------------
    // INVENTORY SYNC CHECK
    // --------------------------------------------------------
    checkInventorySync() {
        const player = window.GameEngine?.state?.player;
        if (!player) return;

        const inv = player.inventory || [];

        if (this.lastInventoryCount === null) {
            this.lastInventoryCount = inv.length;
            return;
        }

        if (inv.length !== this.lastInventoryCount) {
            console.log("✔ Inventory changed");

            if (PanelManager.currentPanel === "inventoryPanel") {
                const panel = window.inventoryPanel;

                if (!panel._lastRender || Date.now() - panel._lastRender > 200) {
                    console.warn("⚠ Inventory changed but inventoryPanel did not refresh");
                }
            }

            this.lastInventoryCount = inv.length;
        }
    }
};

setInterval(() => WiringDebugger.tick(), 300);
