// =======================================================
// SHADOWSKINGS — THRONE PANEL (STABLE CANONICAL VERSION)
// WITH SHADOW NETWORK TAB INTEGRATION + EXIT MAP MODE FIX
// =======================================================

window.thronePanel = {

    init() {
        console.log("ThronePanel initialized");

        this.loadPlayerInfo();
        this.loadResources();
        this.loadStructures();
        this.loadLegacyStats();
        this.loadAchievements();
        this.loadKingdomLevel();
        this.loadHeroes();
        this.bindCommands();

        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }

        EventBus.on("playerUpdated", () => {
            this.loadResources();
            this.loadStructures();
            this.loadLegacyStats();
            this.loadAchievements();
            this.loadKingdomLevel();
        });
    },

    // =======================================================
    // PLAYER INFO
    // =======================================================
    loadPlayerInfo() {
        const player = GameEngine.state.player;
        if (!player) return;

        const nameEl = document.getElementById("throne-player-name");
        if (nameEl) nameEl.textContent = player.name || "Unknown";

        const raceEl = document.getElementById("throne-player-race");
        const portraitEl = document.getElementById("throne-race-portrait");

        // If we can't even find the portrait element, bail early
        if (!raceEl && !portraitEl) return;

        // -------------------------------------------------------
        // Resolve race ID and race definition
        // -------------------------------------------------------
        let raceId = null;
        let raceDef = null;

        // Case 1: race is a string ID (what raceSelectionPanel sets)
        if (typeof player.race === "string") {
            raceId = player.race;
        }

        // Case 2: race is an object with id
        if (!raceId && player.race && typeof player.race === "object") {
            raceId = player.race.id || player.race.name || null;
        }

        // Look up race definition from game data, if available
        if (raceId && GameEngine.state?.data?.races) {
            raceDef = GameEngine.state.data.races[raceId] || null;
        }

        // -------------------------------------------------------
        // Set race name text
        // -------------------------------------------------------
        let raceName = "Unknown";

        if (raceDef && raceDef.name) {
            raceName = raceDef.name;
        } else if (player.race && typeof player.race === "object" && player.race.name) {
            raceName = player.race.name;
        } else if (typeof player.race === "string") {
            raceName = player.race;
        }

        if (raceEl) raceEl.textContent = raceName;

        // -------------------------------------------------------
        // Set race portrait
        // -------------------------------------------------------
        if (!portraitEl) return;

        let portraitFile = null;

        // Prefer raceDef.portrait if we have it
        if (raceDef && raceDef.portrait) {
            portraitFile = raceDef.portrait;
        }
        // Fallback: object-based race with portrait
        else if (player.race && typeof player.race === "object" && player.race.portrait) {
            portraitFile = player.race.portrait;
        }
        // Fallback: build from raceId
        else if (raceId) {
            portraitFile = `${raceId}.png`;
        }

        // Final fallback
        if (!portraitFile) {
            portraitFile = "default.png";
        }

        // Ensure .png extension
        if (!portraitFile.endsWith(".png")) {
            portraitFile += ".png";
        }

        const src = `./assets/portraits/races/${portraitFile}`;
        portraitEl.onerror = () => console.error("Failed to load race portrait:", src);
        portraitEl.src = src;
    },

    // =======================================================
    // RESOURCES
    // =======================================================
    loadResources() {
        const player = GameEngine.state.player;
        if (!player || !player.resources) return;

        const res = player.resources;

        const set = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value ?? 0;
        };

        set("res-acres", res.acres);
        set("res-gold", res.gold);
        set("res-vault-gold", res.vaultGold);
        set("res-mana", res.mana);
        set("res-income", res.income);
        set("res-upkeep", res.upkeep);

        set("res-troops", res.troops);
        set("res-thieves", res.thieves);
        set("res-army-power", res.armyPower);
        set("res-defense-power", res.defensePower);
    },

    // =======================================================
    // STRUCTURES
    // =======================================================
    loadStructures() {
        const player = GameEngine.state.player;
        if (!player || !player.structures) return;

        const set = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value ?? 0;
        };

        set("res-castle", player.structures.castles?.count);
        set("res-tower", player.structures.towers?.count);
    },

    // =======================================================
    // LEGACY STATS
    // =======================================================
    loadLegacyStats() {
        const stats = GameEngine.state.player.stats || {};

        const set = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value ?? 0;
        };

        set("stat-razes", stats.razes);
        set("stat-troops-killed", stats.troopsKilled);
        set("stat-defensive-kills", stats.defensiveKills);
    },

    // =======================================================
    // ACHIEVEMENTS
    // =======================================================
    loadAchievements() {
        const ach = GameEngine.state.player.achievements || {};

        const countEl = document.getElementById("stat-achievements");
        const titleEl = document.getElementById("stat-achievement-title");

        if (countEl) countEl.textContent = ach.unlocked ?? 0;
        if (titleEl) titleEl.textContent = ach.title || "None";
    },

    // =======================================================
    // KINGDOM LEVEL
    // =======================================================
    loadKingdomLevel() {
        const player = GameEngine.state.player;
        if (!player) return;

        const el = document.getElementById("stat-kingdom-level");
        if (el) el.textContent = player.kingdomLevel ?? 1;
    },

    // =======================================================
    // HEROES
    // =======================================================
    loadHeroes() {
        const player = GameEngine.state.player;
        if (!player || !Array.isArray(player.heroes)) return;

        const heroCards = document.querySelectorAll(".hero-card");

        heroCards.forEach((card, i) => {
            const hero = player.heroes[i];
            if (!hero) return;

            const nameEl = card.querySelector(".hero-name");
            const metaEl = card.querySelector(".hero-meta");
            const portraitEl = card.querySelector(".hero-portrait");

            if (nameEl) nameEl.textContent = hero.name || "Unknown";
            if (metaEl) metaEl.textContent = `Lv ${hero.level ?? 1} • ${hero.class || "Class"}`;

            if (portraitEl && hero.portrait) {
                portraitEl.style.backgroundImage =
                    `url('./assets/portraits/heroes/${hero.portrait}')`;
                portraitEl.style.backgroundSize = "cover";
                portraitEl.style.backgroundPosition = "center";
            }
        });
    },

    // =======================================================
    // COMMAND BINDINGS (PANEL SWITCHING)
    // =======================================================
    bindCommands() {
        document.querySelectorAll(".cmd-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const panel = btn.dataset.panel;
                if (!panel) return;

                // ⭐ ALWAYS EXIT MAP MODE BEFORE SWITCHING PANELS
                if (window.Overlay?.close) Overlay.close();
                if (window.mapOverlay?.onHide) mapOverlay.onHide();
                if (window.mapEngine) mapEngine.active = false;
                if (window.inputHandler) inputHandler.active = false;

                // NEW: Shadow Network Panel
                if (panel === "shadowNetworkPanel") {
                    PanelManager.show("shadowNetworkPanel");
                    if (window.ShadowNetworkPanel?.init) {
                        window.ShadowNetworkPanel.init();
                    }
                    return;
                }

                // Existing overlays
                if (panel.endsWith("Overlay")) {
                    Overlay.open(panel);
                    return;
                }

                // Default panel behavior
                PanelManager.show(panel);
            });
        });
    }
};
