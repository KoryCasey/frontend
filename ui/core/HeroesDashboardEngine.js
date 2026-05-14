// ======================================================================
// SHADOWSKINGS — HEROES DASHBOARD ENGINE (HARD-PATCHED VERSION)
// ======================================================================

window.HeroesDashboardEngine = {

    heroes: [],
    heroData: {},
    gearData: {},

    // ------------------------------------------------------------------
    // INIT
    // ------------------------------------------------------------------
    async init() {
        const player = GameEngine.state.player;
        if (!player) {
            console.warn("[HeroesDashboardEngine] No player data found.");
            this.heroes = [];
            return;
        }

        // --------------------------------------------------------------
        // 1) TAKE GEAR FROM GAMEENGINE STATE IF PRESENT
        // --------------------------------------------------------------
        this.gearData = GameEngine.state.data?.gear || {};
        console.log("[HeroesDashboardEngine] Raw gearData from GameEngine.state.data.gear:", this.gearData);

        // --------------------------------------------------------------
        // 2) NORMALIZE: ARRAY FORMAT → DICTIONARY FORMAT
        //    Supports both:
        //    { gear: [ { id, ... }, ... ] }
        //    and [ { id, ... }, ... ]
        // --------------------------------------------------------------
        if (Array.isArray(this.gearData)) {
            const dict = {};
            this.gearData.forEach(item => {
                if (item && item.id) dict[item.id] = item;
            });
            this.gearData = dict;
            console.log("[HeroesDashboardEngine] Normalized gearData (array → dict) from plain array");
        } else if (this.gearData && Array.isArray(this.gearData.gear)) {
            const dict = {};
            this.gearData.gear.forEach(item => {
                if (item && item.id) dict[item.id] = item;
            });
            this.gearData = dict;
            console.log("[HeroesDashboardEngine] Normalized gearData (array → dict) from .gear property");
        }

        // --------------------------------------------------------------
        // 3) FALLBACK: IF STILL EMPTY, LOAD data/gear/gearItems.json
        // --------------------------------------------------------------
        if (!this.gearData || Object.keys(this.gearData).length === 0) {
            try {
                console.log("[HeroesDashboardEngine] gearData empty, loading data/gear/gearItems.json...");
                const response = await fetch("data/gear/gearItems.json");
                const json = await response.json();

                if (Array.isArray(json)) {
                    const dict = {};
                    json.forEach(item => {
                        if (item && item.id) dict[item.id] = item;
                    });
                    this.gearData = dict;
                    console.log("[HeroesDashboardEngine] Loaded + normalized gearItems.json (array → dict)");
                } else if (Array.isArray(json.gear)) {
                    const dict = {};
                    json.gear.forEach(item => {
                        if (item && item.id) dict[item.id] = item;
                    });
                    this.gearData = dict;
                    console.log("[HeroesDashboardEngine] Loaded + normalized gearItems.json (.gear array → dict)");
                } else {
                    this.gearData = json;
                    console.log("[HeroesDashboardEngine] Loaded gearItems.json as dict");
                }
            } catch (err) {
                console.error("[HeroesDashboardEngine] Failed to load gearItems.json", err);
                this.gearData = {};
            }
        }

        console.log("[HeroesDashboardEngine] Final gearData keys:", Object.keys(this.gearData));

        // --------------------------------------------------------------
        // LOAD HEROES
        // --------------------------------------------------------------
        await this._loadHeroesFromPlayer(player);

        this.heroes.forEach(h => this._normalizeHero(h));

        console.log("[HeroesDashboardEngine] Initialized. Heroes loaded:", this.heroes.map(h => h.id));

        // ------------------------------------------------------------------
        // HERO → TACTICAL ARMY INSERTION
        // ------------------------------------------------------------------
        if (!Array.isArray(GameEngine.state.army)) {
            GameEngine.state.army = [];
        }

        this.heroes.forEach(hero => {
            const heroArmyId = "hero_" + hero.id;

            const exists = GameEngine.state.army.some(h => h.id === heroArmyId && h.category === "Hero");
            if (!exists) {
                GameEngine.state.army.push({
                    id: heroArmyId,
                    name: hero.name,
                    portrait: hero.portrait,
                    category: "Hero",
                    tier: "Unique",
                    quantity: 1,
                    finalStats: this.getHeroStats(hero.id)
                });
            }
        });

        EventBus.emit("playerUpdated");
    },

    // ------------------------------------------------------------------
    // LOAD HEROES FROM PLAYER
    // ------------------------------------------------------------------
    async _loadHeroesFromPlayer(player) {
        const heroEntries = player.heroes || [];
        const loadedHeroes = [];

        for (const entry of heroEntries) {
            if (typeof entry === "string") {
                const id = entry;
                const hero = await this._loadHeroJson(id);
                if (hero) {
                    loadedHeroes.push(hero);
                    this.heroData[id] = hero;
                }
            } else if (entry && typeof entry === "object") {
                const id = entry.id;
                loadedHeroes.push(entry);
                if (id) {
                    this.heroData[id] = entry;
                }
            }
        }

        this.heroes = loadedHeroes;
    },

    async _loadHeroJson(id) {
        try {
            const response = await fetch(`data/heroes/${id}.json`);
            if (!response.ok) {
                console.warn(`[HeroesDashboardEngine] Failed to load hero JSON for '${id}':`, response.status);
                return null;
            }
            const data = await response.json();
            data.id = data.id || id;
            return data;
        } catch (err) {
            console.error(`[HeroesDashboardEngine] Error loading hero JSON for '${id}':`, err);
            return null;
        }
    },

    // ------------------------------------------------------------------
    // NORMALIZE HERO STRUCTURE
    // ------------------------------------------------------------------
    _normalizeHero(hero) {
        hero.level = hero.level || 1;
        hero.xp = hero.xp || 0;
        hero.xpToNext = hero.xpToNext || this._xpRequired(hero.level);

        hero.portrait = hero.portrait || `assets/portraits/heroes/${hero.id}.png`;

        const s = hero.stats || {};
        hero.baseStats = hero.baseStats || {
            power: s.power ?? 0,
            defense: s.defense ?? 0,
            health: s.health ?? s.hp ?? 100,
            speed: s.speed ?? 10,
            resistance: s.resistance ?? 0,
            attack: s.attack ?? 10,
            magic: s.magic ?? 0,
            ranged: s.ranged ?? 0,
            dodge: s.dodge ?? 0,
            block: s.block ?? 0,
            crit: s.crit ?? 0
        };

        hero.gear = hero.gear || {};
        hero.inventory = hero.inventory || [];

        hero.busy = hero.busy || false;
        hero.busyUntil = hero.busyUntil || null;

        hero.history = hero.history || [];
    },

    // ------------------------------------------------------------------
    // HERO LIST + GETTERS
    // ------------------------------------------------------------------
    getHeroList() {
        return this.heroes;
    },

    getHero(id) {
        return this.heroes.find(h => h.id === id) || null;
    },

    // ------------------------------------------------------------------
    // EQUIPPED GEAR
    // ------------------------------------------------------------------
    _getEquippedGearItems(hero) {
        if (!this.gearData || !hero.gear) return [];

        const items = [];
        for (const slot in hero.gear) {
            const itemId = hero.gear[slot];
            if (!itemId) continue;

            const item = this.gearData[itemId];
            if (item) items.push(item);
        }
        return items;
    },

    // ------------------------------------------------------------------
    // HERO STATS (BASE + GEAR)
    // ------------------------------------------------------------------
    getHeroStats(heroId) {
        const hero = this.getHero(heroId);
        if (!hero) return {};

        const baseStats = hero.baseStats || {
            power: 0,
            defense: 0,
            health: 100,
            speed: 10,
            resistance: 0,
            attack: 10,
            magic: 0,
            ranged: 0,
            dodge: 0,
            block: 0,
            crit: 0
        };

        const gearItems = this._getEquippedGearItems(hero);

        const { base, final } = window.calculateFinalStats(baseStats, gearItems, {});

        hero._lastBaseStats = base;
        hero._lastFinalStats = final;

        return final;
    },

    // ------------------------------------------------------------------
    // HERO POWER SCORE
    // ------------------------------------------------------------------
    computePower(heroId) {
        const stats = this.getHeroStats(heroId);
        if (!stats) return 0;

        const atk = stats.attack || stats.power || 0;
        const def = stats.defense || 0;
        const hp  = stats.health || 0;
        const spd = stats.speed || 0;

        const power =
            atk * 2.0 +
            def * 1.5 +
            hp * 0.4 +
            spd * 0.8;

        return Math.max(1, Math.round(power));
    },

    // ------------------------------------------------------------------
    // XP + LEVEL SYSTEM
    // ------------------------------------------------------------------
    addXP(heroId, amount) {
        const hero = this.getHero(heroId);
        if (!hero) return;

        hero.xp += amount;

        let leveled = false;

        while (hero.xp >= hero.xpToNext) {
            hero.xp -= hero.xpToNext;
            hero.level++;
            hero.xpToNext = this._xpRequired(hero.level);
            leveled = true;
        }

        EventBus.emit("playerUpdated");

        if (leveled) {
            EventBus.emit("heroLevelUp", { heroId, level: hero.level });
        }
    },

    _xpRequired(level) {
        return 50 + level * 25;
    },

    // ------------------------------------------------------------------
    // HERO BUSY SYSTEM
    // ------------------------------------------------------------------
    setBusy(heroId, durationSeconds) {
        const hero = this.getHero(heroId);
        if (!hero) return;

        hero.busy = true;
        hero.busyUntil = Date.now() + durationSeconds * 1000;

        EventBus.emit("playerUpdated");
    },

    updateBusyStates() {
        const now = Date.now();

        let changed = false;

        this.heroes.forEach(hero => {
            if (!hero.busy) return;

            if (hero.busyUntil && now >= hero.busyUntil) {
                hero.busy = false;
                hero.busyUntil = null;
                changed = true;
            }
        });

        if (changed) {
            EventBus.emit("playerUpdated");
        }
    },

    // ------------------------------------------------------------------
    // HERO HISTORY
    // ------------------------------------------------------------------
    addHistory(heroId, entry) {
        const hero = this.getHero(heroId);
        if (!hero) return;

        hero.history.push({
            timestamp: Date.now(),
            ...entry
        });

        if (hero.history.length > 50) {
            hero.history.shift();
        }

        EventBus.emit("playerUpdated");
    },

    getHistory(heroId) {
        const hero = this.getHero(heroId);
        return hero ? hero.history : [];
    },

    // ------------------------------------------------------------------
    // SAVE BACK TO PLAYER
    // ------------------------------------------------------------------
    save() {
        if (!GameEngine.state.player) return;

        GameEngine.state.player.heroes = this.heroes;
        SaveSystem.savePlayer();

        EventBus.emit("playerUpdated");
    }
};
