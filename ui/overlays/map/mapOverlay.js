// ===============================================
// SHADOWSKINGS — MAP OVERLAY UI (SAFE VERSION)
// ===============================================

console.log("[mapOverlay] Map overlay UI script loaded");

const MapOverlayUI = {
    clockIntervalId: null,

    onShow() {
        console.log("[mapOverlay] onShow called");

        // Show overlay root
        const overlay = document.getElementById("map-overlay-root");
        if (overlay) overlay.style.display = "block";

        // Show all children
        document.querySelectorAll("#map-overlay-root *").forEach(el => {
            el.style.display = "block";
        });

        this.initClock();
        this.initLegend();

        this.waitForWorld(() => {
            console.log("[mapOverlay] World ready — initializing UI modules");

            this.initActionBar();
            document.dispatchEvent(new Event("WorldReady"));
            this.initSelection();
            this.initInput();

            if (window.PlayerPlacementEngine && GameEngine.state.player) {
                PlayerPlacementEngine.init(GameEngine.state.player);
            }
        });
    },

    waitForWorld(callback) {
        const check = () => {
            if (window.worldMapState?.seats?.length > 0) {
                callback();
            } else {
                requestAnimationFrame(check);
            }
        };
        check();
    },

    // ------------------------------------------------------------
    // CLOCK
    // ------------------------------------------------------------
    initClock() {
        const clockEl = document.getElementById("mapClockDisplay");
        if (!clockEl) return;

        let age = 1, month = 1, day = 1, worldSeconds = 0;

        const update = () => {
            worldSeconds++;

            const h = Math.floor(worldSeconds / 3600) % 24;
            const m = Math.floor(worldSeconds / 60) % 60;
            const s = worldSeconds % 60;

            if (worldSeconds >= 86400) {
                worldSeconds = 0;
                day++;

                if (day > 30) {
                    day = 1;
                    month++;

                    if (month > 24) {
                        month = 1;
                        age++;
                    }
                }
            }

            clockEl.textContent =
                `Age ${age} — Month ${month} — Day ${day} — ${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
        };

        update();
        this.clockIntervalId = setInterval(update, 1000);
    },

    // ------------------------------------------------------------
    // LEGEND — SAFE DEFAULTS FOR NEW PLAYERS
    // ------------------------------------------------------------
    initLegend() {
        const legend = document.getElementById("mapLegendPanel");
        if (!legend) return;

        const p = GameEngine.state.player;
        if (!p) {
            legend.textContent = "Player data not loaded.";
            return;
        }

        // ⭐ SAFE DEFAULTS
        const r = p.resources || {
            acres: 0,
            gold: 0,
            vaultGold: 0,
            mana: 0,
            income: 0,
            upkeep: 0,
            troops: 0,
            thieves: 0,
            armyPower: 0,
            defensePower: 0
        };

        const st = p.structures || {
            castles: { count: 0 },
            towers: { count: 0 },
            mageTowers: { count: 0 }
        };

        const s = p.stats || {
            razes: 0,
            troopsKilled: 0,
            defensiveKills: 0
        };

        const a = p.achievements || {
            unlocked: 0,
            title: "None"
        };

        const kingdomLevel = p.kingdomLevel || 1;

        legend.innerHTML = `
            <div>Acres: ${r.acres}</div>
            <div>Gold: ${r.gold}</div>
            <div>Vault: ${r.vaultGold}</div>
            <div>Mana: ${r.mana}</div>
            <div>Income: ${r.income}</div>
            <div>Upkeep: ${r.upkeep}</div>
            <div>Troops: ${r.troops}</div>
            <div>Thieves: ${r.thieves}</div>
            <div>Army Power: ${r.armyPower}</div>
            <div>Defense Power: ${r.defensePower}</div>

            <div>Castles: ${st.castles.count}</div>
            <div>Towers: ${st.towers.count}</div>
            <div>Mage Towers: ${st.mageTowers.count}</div>

            <div>Razes: ${s.razes}</div>
            <div>Troops Killed: ${s.troopsKilled}</div>
            <div>Defensive Kills: ${s.defensiveKills}</div>

            <div>Achievements: ${a.unlocked}</div>
            <div>Title: ${a.title}</div>

            <div>Kingdom Level: ${kingdomLevel}</div>
        `;

        console.log("[mapOverlay] Legend panel populated safely");
    },

    // ------------------------------------------------------------
    // ACTION BAR
    // ------------------------------------------------------------
    initActionBar() {
        const barEl = document.getElementById("mapActionBar");
        if (!barEl) {
            console.warn("[mapOverlay] mapActionBar element missing");
            return;
        }
        if (window.MapActionBar?.init) {
            MapActionBar.init(barEl);
            console.log("[mapOverlay] ActionBar initialized");
        }
    },

    // ------------------------------------------------------------
    // SELECTION
    // ------------------------------------------------------------
    initSelection() {
        if (window.mapSelection) {
            console.log("[mapOverlay] Selection system ready");
        } else {
            console.warn("[mapOverlay] mapSelection missing");
        }
    },

    // ------------------------------------------------------------
    // INPUT HANDLER
    // ------------------------------------------------------------
    initInput() {
        const canvas = document.getElementById("map-canvas");
        if (!canvas) {
            console.error("[mapOverlay] map-canvas not found");
            return;
        }

        if (window.inputHandler?.init) {
            inputHandler.init(canvas);
            console.log("[mapOverlay] Input handler initialized");
        }
    },

    // ------------------------------------------------------------
    // HIDE OVERLAY
    // ------------------------------------------------------------
    onHide() {
        console.log("[mapOverlay] onHide called");

        const overlay = document.getElementById("map-overlay-root");
        if (overlay) overlay.style.display = "none";

        document.querySelectorAll("#map-overlay-root *").forEach(el => {
            el.style.display = "none";
        });

        if (this.clockIntervalId) {
            clearInterval(this.clockIntervalId);
            this.clockIntervalId = null;
        }

        if (window.MapActionBar?.clear) {
            MapActionBar.clear();
        }
    }
};

window.mapOverlay = MapOverlayUI;
