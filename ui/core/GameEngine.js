// ============================================================
// EVENT BUS (MUST BE FIRST)
// ============================================================
const EventBus = {
    events: {},

    init() {
        console.log("EventBus initialized.");
    },

    on(event, handler) {
        if (!this.events[event]) this.events[event] = [];
        this.events[event].push(handler);
    },

    emit(event, data) {
        if (this.events[event]) {
            this.events[event].forEach(h => h(data));
        }
    }
};

// ============================================================
// SHADOWSKINGS — CORE GAME ENGINE (BACKEND-INTEGRATED VERSION)
// ============================================================
const GameEngine = {

    state: {
        player: null,
        playerRace: null,

        arcane: {
            mana: 1000,
            maxMana: 1000,
            cooldowns: {}
        },

        market: {
            listings: []
        },

        data: {
            races: {},
            gear: [],
            enemies: [],
            quests: [],
            world: {
                kingdoms: [],
                regions: []
            },
            researchTree: null,
            houses: null
        },

        // Tactical Combat Army
        army: []
    },

    // ============================================================
    // INITIALIZATION
    // ============================================================
    async init() {
        console.log("Initializing Shadowskings...");

        await this.loadAllData();
        await this.loadMarket();
        await this.initPoliticalEngines();

        if (window.CastleEngine?.init) await CastleEngine.init();
        if (window.MageTowerEngine?.init) await MageTowerEngine.init();

        if (window.RaceTroopGenerator) {
            RaceTroopGenerator.init(this.state.data.races);
            console.log("RaceTroopGenerator initialized.");
        }

        EventBus.init();
        PanelManager.init();
        await PanelManager.show("loginPanel");

        this.startTickLoop();
    },

    // ============================================================
    // POLITICAL ENGINES
    // ============================================================
    async initPoliticalEngines() {
        console.log("[GameEngine] Initializing political engines...");

        let houses = this.state.data.houses;
        if (houses && !Array.isArray(houses) && Array.isArray(houses.houses)) {
            houses = houses.houses;
        }

        if (Array.isArray(houses)) {
            if (window.HouseEngine?.loadHouses) HouseEngine.loadHouses(houses);

            const marshals = [];
            houses.forEach(h => { if (h.marshal) marshals.push(h.marshal); });

            if (window.WarlordEngine?.loadMarshals) {
                WarlordEngine.loadMarshals(marshals);
            }
        }

        if (window.FactionEngine?.init) {
            await FactionEngine.init();
        }

        console.log("[GameEngine] Political engines initialized.");
    },

    // ============================================================
    // SAVE PLAYER TO BACKEND
    // ============================================================
    async savePlayerToBackend() {
        const token = localStorage.getItem("sk_token");
        if (!token || !this.state?.player) return;

        try {
            await fetch("https://api.shadowskings.com/player/update", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                },
                body: JSON.stringify(this.state.player)
            });
        } catch (err) {
            console.error("[GameEngine] Failed to save player:", err);
        }
    },

    // ============================================================
    // TICK LOOP (AUTOSAVE ADDED)
    // ============================================================
    startTickLoop() {
        console.log("Starting game tick loop...");

        setInterval(async () => {
            const player = this.state.player;
            if (!player) return;

            if (typeof StructureEngine !== "undefined") StructureEngine.update(player);
            if (typeof ProductionEngine !== "undefined") ProductionEngine.update(player);
            if (typeof UpkeepEngine !== "undefined") UpkeepEngine.update(player);
            if (typeof PowerEngine !== "undefined") PowerEngine.update(player);
            if (typeof KingdomLevelEngine !== "undefined") KingdomLevelEngine.update(player);

            if (window.CastleEngine?.tick) CastleEngine.tick();
            if (window.MageTowerEngine?.tick) MageTowerEngine.tick();

            // Shield expiration
            if (player.shieldExpiresAt) {
                const expires = new Date(player.shieldExpiresAt).getTime();
                if (Date.now() > expires) {
                    player.shieldExpiresAt = null;
                    console.log("[Shield] Player shield expired.");
                }
            }

            EventBus.emit("playerUpdated", player);

            await this.savePlayerToBackend();

        }, 60000);
    },

    // ============================================================
    // DATA LOADING
    // ============================================================
    async loadAllData() {
        console.log("Loading game data...");

        this.state.data.races = await this.loadRaceFolder("data/races");
        this.state.data.gear  = await this.loadJSON("data/gear/gearItems.json");

        const enemiesRaw = await this.loadJSON("data/combat/enemies.json");
        this.state.data.enemies =
            Array.isArray(enemiesRaw?.enemies) ? enemiesRaw.enemies :
            Array.isArray(enemiesRaw)          ? enemiesRaw :
            typeof enemiesRaw === "object"     ? Object.values(enemiesRaw) :
            [];

        const questsData = await this.loadJSON("data/quests/quests.json");
        this.state.data.quests = questsData?.quests || [];

        const kingdomsRaw = await this.loadJSON("data/world/kingdoms.json");
        const regionsRaw  = await this.loadJSON("data/world/regions.json");

        const housesRaw = await this.loadJSON("data/factions/houses.json");
        this.state.data.houses = housesRaw?.houses || housesRaw || [];

        const kingdoms = Array.isArray(kingdomsRaw?.kingdoms)
            ? kingdomsRaw.kingdoms
            : Array.isArray(kingdomsRaw)
                ? kingdomsRaw
                : [];

        kingdoms.forEach(k => {
            if (!Array.isArray(k.scoutReports)) k.scoutReports = [];
        });

        this.state.data.world = {
            kingdoms,
            regions: Array.isArray(regionsRaw?.regions)
                ? regionsRaw.regions
                : Array.isArray(regionsRaw)
                    ? regionsRaw
                    : []
        };

        this.state.data.researchTree = await this.loadJSON("data/research/researchTree.json");

        console.log("All data loaded.");
        console.log("Player (from backend, not local) will be loaded via GameEngine.loadPlayerFromServer().");
    },

    // ============================================================
    // BACKEND PLAYER LOADER (WITH TROOP LOAD)
    // ============================================================
    async loadPlayerFromServer(playerData) {
        if (!playerData) {
            console.error("[GameEngine] loadPlayerFromServer called with null/undefined data.");
            return;
        }

        const backendPlayer = playerData.player || playerData;

        if (!this.state.player) this.state.player = {};

        // Ensure heroes exist BEFORE merge
        if (!this.state.player.heroes || this.state.player.heroes.length === 0) {
            this.state.player.heroes = ["ardyn", "kael", "uncrowned"];
        }

        // Merge backend data without wiping heroes
        Object.assign(this.state.player, backendPlayer);

        // ============================================================
        // LOAD TROOPS FROM BACKEND
        // ============================================================
        try {
            const res = await fetch(`https://api.shadowskings.com/api/army/load/${this.state.player._id}`);
            const data = await res.json();
            this.state.player.troops = data.troops || [];
            console.log("[GameEngine] Troops loaded from backend:", this.state.player.troops);
        } catch (err) {
            console.error("[GameEngine] Failed to load troops:", err);
            this.state.player.troops = [];
        }

        // Ensure heroes still exist after merge
        if (!this.state.player.heroes || this.state.player.heroes.length === 0) {
            this.state.player.heroes = ["ardyn", "kael", "uncrowned"];
        }

        console.log("[GameEngine] Player loaded from backend (merged):", this.state.player);

        // Race normalization
        const race = this.state.player.race;
        if (race) {
            if (typeof race === "string") {
                this.state.playerRace = race.toLowerCase().replace("race_", "");
            } else if (typeof race === "object" && race.id) {
                this.state.playerRace = race.id.toLowerCase().replace("race_", "");
            }
        }

        // Initialize heroes dashboard now that player exists
        if (window.HeroesDashboardEngine?.init) {
            await HeroesDashboardEngine.init();
        }

        // HERO → TACTICAL ARMY INJECTION
        if (!Array.isArray(this.state.army)) {
            this.state.army = [];
        }

        if (Array.isArray(HeroesDashboardEngine.heroes)) {
            HeroesDashboardEngine.heroes.forEach(hero => {
                const heroArmyId = "hero_" + hero.id;
                const exists = this.state.army.some(h => h.id === heroArmyId && h.category === "Hero");
                if (!exists) {
                    this.state.army.push({
                        id: heroArmyId,
                        name: hero.name,
                        portrait: hero.portrait,
                        category: "Hero",
                        tier: "Unique",
                        quantity: 1,
                        finalStats: HeroesDashboardEngine.getHeroStats(hero.id)
                    });
                }
            });
        }

        console.log("Heroes injected into tactical army:", this.state.army);

        if (typeof SaveSystem !== "undefined" && SaveSystem.init) {
            SaveSystem.init(this.state.player);
        }

        if (window.PanelManager?.show) {
            PanelManager.show("thronePanel");
        }
    },

    // ============================================================
    // PLAYER HELPERS
    // ============================================================
    setPlayer(playerObj) {
        this.state.player = playerObj;
        console.log("Player set:", playerObj);
    },

    setRace(raceObj) {
        if (!this.state.player) this.state.player = {};
        this.state.player.race = raceObj;

        const normalized = raceObj.id.toLowerCase().replace("race_", "");
        this.state.playerRace = normalized;

        console.log("Race selected:", normalized);
    },

    // ============================================================
    // UI UPDATE HOOK (MISSING FUNCTION ADDED)
    // ============================================================
    notifyPlayerUpdated() {
        console.log("[GameEngine] Player updated — refreshing UI");

        if (window.UIEngine?.refreshPlayerPanel) {
            UIEngine.refreshPlayerPanel(this.state.player);
        }

        if (window.InventoryUI?.refresh) {
            InventoryUI.refresh();
        }

        if (window.TroopsModule?.refresh) {
            TroopsModule.refresh();
        }

        EventBus.emit("playerUpdated", this.state.player);
    },

    // ============================================================
    // RESEARCH HELPERS
    // ============================================================
    getResearchTree() {
        return this.state.data.researchTree;
    },

    getResearchNode(id) {
        const tree = this.state.data.researchTree;
        if (!tree || !Array.isArray(tree.categories)) return null;

        for (const category of tree.categories) {
            if (!Array.isArray(category.nodes)) continue;
            const node = category.nodes.find(n => n.id === id);
            if (node) return node;
        }
        return null;
    },

    getResearchCategory(categoryId) {
        const tree = this.state.data.researchTree;
        if (!tree || !Array.isArray(tree.categories)) return null;
        return tree.categories.find(c => c.id === categoryId) || null;
    },

    isResearchCompleted(id) {
        return this.state.player?.research?.completed?.includes(id) || false;
    },

    isResearching(id) {
        const active = this.state.player?.research?.active;
        return active ? active.id === id : false;
    },

    startResearch(id, timeSeconds) {
        if (!this.state.player.research) {
            this.state.player.research = { completed: [], active: null };
        }

        this.state.player.research.active = {
            id,
            endsAt: Date.now() + timeSeconds * 1000
        };

        EventBus.emit("researchUpdated", this.state.player.research);
    },

    completeResearch(id) {
        if (!this.state.player.research) return;

        if (!this.state.player.research.completed.includes(id)) {
            this.state.player.research.completed.push(id);
        }

        this.state.player.research.active = null;

        EventBus.emit("researchUpdated", this.state.player.research);
    },

    // ============================================================
    // MARKETPLACE
    // ============================================================
    async loadMarket() {
        console.log("Loading marketplace data...");
        const data = await this.loadJSON("data/market/listings.json");
        this.state.market.listings =
            data?.listings && Array.isArray(data.listings)
                ? data.listings
                : [];
        console.log("Marketplace loaded:", this.state.market.listings.length, "listings");
    },

    async saveMarket() {
        EventBus.emit("saveMarketData", this.state.market);
    },

    createListing({ type, name, amount, price, rarity }) {
        const player = this.state.player;

        if (type === "troop") {
            const troop = player.troops.find(t => t.name === name);
            if (!troop || troop.amount < amount) {
                return { success: false, error: "Not enough troops." };
            }
            troop.amount -= amount;
        }

        if (type === "resource") {
            const resource = player.resources.find(r => r.name === name);
            if (!resource || resource.amount < amount) {
                return { success: false, error: "Not enough resources." };
            }
            resource.amount -= amount;
        }

        const listing = {
            id: "listing_" + Date.now(),
            seller: player.id,
            type,
            name,
            amount,
            price,
            rarity,
            timestamp: Date.now()
        };

        this.state.market.listings.push(listing);
        this.saveMarket();

        return { success: true, listing };
    },

    // ============================================================
    // QUEST HELPERS
    // ============================================================
    getQuestById(questId) {
        return this.state.data.quests?.find(q => q.id === questId) || null;
    },

    // ============================================================
    // HERO HELPERS
    // ============================================================
    getActiveHero() {
        const player = this.state.player;
        if (!player) return null;

        if (Array.isArray(player.heroes) && player.heroes.length > 0) {
            return player.heroes[0];
        }

        if (player.activeHeroId && player.heroes?.[player.activeHeroId]) {
            return player.heroes[player.activeHeroId];
        }

        return null;
    },

    // ============================================================
    // WORLD HELPERS
    // ============================================================
    getKingdomById(id) {
        return this.state.data.world.kingdoms?.find(k => k.id === id) || null;
    },

    // ============================================================
    // SHIELD SYSTEM
    // ============================================================
    applyShield(minutes) {
        if (!this.state?.player) return;

        const now = Date.now();
        const duration = minutes * 60 * 1000;

        const current = this.state.player.shieldExpiresAt
            ? new Date(this.state.player.shieldExpiresAt).getTime()
            : now;

        const newExpiration = Math.max(current, now) + duration;

        this.state.player.shieldExpiresAt = new Date(newExpiration);

        console.log(
            `[Shield] Applied for ${minutes} minutes. New expiration: ${this.state.player.shieldExpiresAt}`
        );
    },

    isShieldActive() {
        const expires = this.state?.player?.shieldExpiresAt
            ? new Date(this.state.player.shieldExpiresAt).getTime()
            : 0;

        return Date.now() < expires;
    },

    applyShieldToPlayer(minutes) {
        this.applyShield(minutes);
    },

    applyShieldToTarget(targetPlayer, minutes) {
        if (!targetPlayer) return;

        const now = Date.now();
        const duration = minutes * 60 * 1000;

        const current = targetPlayer.shieldExpiresAt
            ? new Date(targetPlayer.shieldExpiresAt).getTime()
            : now;

        targetPlayer.shieldExpiresAt = new Date(Math.max(current, now) + duration);

        console.log(`[Shield] Applied to target for ${minutes} minutes.`);
    },

    // ============================================================
    // RACE FOLDER LOADER
    // ============================================================
    async loadRaceFolder(folderPath) {
        const raceFiles = [
            "ashenforged.json","avian.json","beastkin.json","celestials.json","deepkin.json",
            "demonkin.json","dragonkin.json","elf.json","faeborn.json","frostborne.json",
            "giantkin.json","golemforged.json","halfling.json","highborne.json","high_elf.json",
            "humans.json","ironbound.json","lycanborn.json","orc.json","sandborn.json",
            "serpentkin.json","shadowborn.json","stonekin.json","stormkin.json","trollborn.json",
            "undying.json","voidspawn.json","wildborne.json"
        ];

        const races = {};
        for (const file of raceFiles) {
            const data = await this.loadJSON(`${folderPath}/${file}`);
            if (data?.id) races[data.id] = data;
        }
        return races;
    },

    // ============================================================
    // JSON LOADER
    // ============================================================
    async loadJSON(path) {
        const res = await fetch(path);
        if (!res.ok) {
            console.error(`Failed to load JSON: ${path}`);
            return null;
        }
        return res.json();
    }
};

// ============================================================
// GLOBAL EXPORT
// ============================================================
window.GameEngine = GameEngine;

window.addEventListener("DOMContentLoaded", () => {
    Loader.init();
    Overlay.init();
    GameEngine.init();
});
