// ======================================================================
// SHADOWSKINGS — HEROES PANEL (FINAL CLEAN WORKING VERSION)
// ======================================================================

console.log("[heroesPanel] Loaded");

window.heroesPanel = {

    currentHeroId: null,

    // --------------------------------------------------------------
    // CLOSE SUPPORT
    // --------------------------------------------------------------
    close() {
        PanelManager.close();
    },

    // --------------------------------------------------------------
    // INIT
    // --------------------------------------------------------------
    init() {
        console.log("[heroesPanel] init called");

        const heroes = HeroesDashboardEngine.getHeroList();
        if (!heroes || heroes.length === 0) {
            console.warn("[heroesPanel] No heroes found.");
            return;
        }

        this.currentHeroId = heroes[0].id;

        this.renderHeroTabs(heroes);
        this.renderHero(this.currentHeroId);
        this.bindInventoryButton();
        this.bindQuestButton();
    },

    // --------------------------------------------------------------
    // RENDER HERO TABS
    // --------------------------------------------------------------
    renderHeroTabs(heroes) {
        const tabs = document.querySelector("#heroes-panel .hero-tabs");
        if (!tabs) return;

        tabs.innerHTML = "";

        heroes.forEach(hero => {
            const btn = document.createElement("button");
            btn.className = "hero-tab";
            btn.dataset.heroId = hero.id;
            btn.textContent = hero.name;

            btn.onclick = () => {
                this.currentHeroId = hero.id;
                this.renderHero(hero.id);

                document.querySelectorAll("#heroes-panel .hero-tab")
                    .forEach(t => t.classList.remove("active"));

                btn.classList.add("active");
            };

            tabs.appendChild(btn);
        });

        const first = tabs.querySelector(".hero-tab");
        if (first) first.classList.add("active");
    },

    // --------------------------------------------------------------
    // RENDER HERO DETAILS
    // --------------------------------------------------------------
    renderHero(heroId) {
        const hero = HeroesDashboardEngine.getHero(heroId);
        if (!hero) return;

        // Portrait
        const portrait = document.querySelector("#heroes-panel .hero-portrait");
        if (portrait) {
            portrait.src = hero.portrait || "assets/portraits/heroes/default.png";
        }

        // Name, title, level, power
        const nameEl   = document.querySelector("#heroes-panel .hero-name");
        const titleEl  = document.querySelector("#heroes-panel .hero-title");
        const levelEl  = document.querySelector("#heroes-panel .hero-level");
        const powerEl  = document.querySelector("#heroes-panel .hero-power");

        if (nameEl)  nameEl.textContent  = hero.name || "";
        if (titleEl) titleEl.textContent = hero.title || "";
        if (levelEl) levelEl.textContent = `Level ${hero.level || 1}`;
        if (powerEl) powerEl.textContent = `Power ${HeroesDashboardEngine.computePower(heroId)}`;

        // Secondary stats
        const sec = hero.stats || {};
        const dodgeEl = document.querySelector("#heroes-panel .value.dodge");
        const blockEl = document.querySelector("#heroes-panel .value.block");
        const critEl  = document.querySelector("#heroes-panel .value.crit");

        if (dodgeEl) dodgeEl.textContent = sec.dodge ?? 0;
        if (blockEl) blockEl.textContent = sec.block ?? 0;
        if (critEl)  critEl.textContent  = sec.crit ?? 0;

        // Main stats
        const stats = HeroesDashboardEngine.getHeroStats(heroId) || {};
        this.renderStatBars(stats, hero);

        // Gear
        this.renderGear(hero);
    },

    // --------------------------------------------------------------
    // RENDER STAT BARS
    // --------------------------------------------------------------
    renderStatBars(stats, hero) {
        const safe = (v) => (v !== undefined && v !== null ? v : 0);

        const map = {
            power: safe(stats.power),
            defense: safe(stats.defense),
            health: safe(stats.hp || stats.health),
            speed: safe(stats.speed),
            resistance: safe(stats.resistance)
        };

        Object.keys(map).forEach(stat => {
            const row = document.querySelector(`#heroes-panel .stat-bar-row[data-stat="${stat}"]`);
            if (!row) return;

            const value = map[stat];

            const baseEl    = row.querySelector(".stat-base");
            const finalEl   = row.querySelector(".stat-final");
            const percentEl = row.querySelector(".stat-percent");
            const fill      = row.querySelector(".stat-bar-fill");

            if (baseEl)    baseEl.textContent    = value;
            if (finalEl)   finalEl.textContent   = value;
            if (percentEl) percentEl.textContent = "";

            if (fill) {
                fill.style.transition = "width 0.45s ease";
                fill.style.width = `${Math.min(value, 100)}%`;
            }
        });

        // CLASS-AWARE OFFENSE
        const offensiveRow = document.querySelector(`#heroes-panel .stat-bar-row[data-stat="offense"]`);
        if (offensiveRow) {
            const h = hero.stats || {};

            let offensiveName = "Offense";
            let offensiveValue = 0;

            if (h.magic > 0) {
                offensiveName = "Magic";
                offensiveValue = h.magic;
            }
            else if (h.ranged > 0) {
                offensiveName = "Ranged";
                offensiveValue = h.ranged;
            }
            else {
                offensiveName = "Attack";
                offensiveValue = h.attack ?? 0;
            }

            const nameEl    = offensiveRow.querySelector(".offensive-name");
            const baseEl    = offensiveRow.querySelector(".stat-base");
            const finalEl   = offensiveRow.querySelector(".stat-final");
            const percentEl = offensiveRow.querySelector(".stat-percent");
            const fill      = offensiveRow.querySelector(".stat-bar-fill");

            if (nameEl)    nameEl.textContent    = offensiveName;
            if (baseEl)    baseEl.textContent    = offensiveValue;
            if (finalEl)   finalEl.textContent   = offensiveValue;
            if (percentEl) percentEl.textContent = "";

            if (fill) {
                fill.style.transition = "width 0.45s ease";
                fill.style.width = `${Math.min(offensiveValue, 100)}%`;
            }
        }
    },

    // --------------------------------------------------------------
    // RENDER GEAR
    // --------------------------------------------------------------
    renderGear(hero) {
        const gear = hero.gear || {};

        document.querySelectorAll("#heroes-panel .gear-slot").forEach(slotEl => {
            const slot = slotEl.dataset.slot;
            const itemId = gear[slot];

            if (!itemId) {
                slotEl.style.backgroundImage = "";
                return;
            }

            const item = HeroesDashboardEngine.gearData[itemId];
            if (!item) return;

            // FIXED: prepend assets/ so the path resolves correctly
            slotEl.style.backgroundImage = `url('assets/${item.icon}')`;
        });
    },

    // --------------------------------------------------------------
    // INVENTORY BUTTON
    // --------------------------------------------------------------
    bindInventoryButton() {
        const btn = document.querySelector("#heroes-panel #open-inventory-btn");
        if (!btn) return;

        btn.onclick = () => {
            PanelManager.show("inventoryPanel", { heroId: this.currentHeroId });
        };
    },

    // --------------------------------------------------------------
    // QUEST BUTTON
    // --------------------------------------------------------------
    bindQuestButton() {
        const btn = document.querySelector("#heroes-panel #send-quest-btn");
        if (!btn) return;

        btn.onclick = () => this.sendToQuests();
    },

    // --------------------------------------------------------------
    // SEND HERO TO QUESTS PANEL
    // --------------------------------------------------------------
    sendToQuests() {
        if (!this.currentHeroId) {
            alert("No hero selected.");
            return;
        }

        window.__selectedQuestHeroId = this.currentHeroId;
        PanelManager.show("questsPanel");
    }
};

// Register panel
PanelManager.registerPanel("heroesPanel", window.heroesPanel);
