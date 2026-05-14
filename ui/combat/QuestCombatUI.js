// ======================================================================
// SHADOWSKINGS — QUEST COMBAT UI (FULL CLEAN UPDATED VERSION)
// Unified with GameEngine.state.player + safe rewards + exit button
// ======================================================================

console.log("[QuestCombatUI] Loaded");

window.QuestCombatUI = {

    heroes: [],
    enemies: [],
    quest: null,

    logEl: null,
    resultBannerEl: null,

    // --------------------------------------------------------------
    // INIT
    // --------------------------------------------------------------
    init() {
        this.logEl = document.getElementById("combat-log-entries");
        this.resultBannerEl = document.getElementById("combat-result-banner");
    },

    // --------------------------------------------------------------
    // LOAD COMBAT PAYLOAD
    // --------------------------------------------------------------
    load(payload) {
        this.quest = payload.quest;
        this.heroes = payload.heroes || [];
        this.enemies = payload.enemies || [];

        this._renderHeroes();
        this._renderEnemies();

        this._clearLog();
        this._hideResult();

        window.partyCombatEngine.start(this.heroes, this.enemies, this);
    },

    // --------------------------------------------------------------
    // RENDER HEROES
    // --------------------------------------------------------------
    _renderHeroes() {
        const container = document.getElementById("combat-hero-panel");
        container.innerHTML = "";

        this.heroes.forEach((hero, index) => {
            const portrait = hero.portrait || `assets/portraits/heroes/${hero.id}.png`;

            const slot = document.createElement("div");
            slot.className = "hero-slot";

            slot.innerHTML = `
                <img class="combat-portrait" src="${portrait}">
                
                <div class="combat-bars">
                    <div class="hp-bar"><div class="hp-fill" id="hero-hp-${index}"></div></div>
                    <div class="power-bar"><div class="power-fill" id="hero-power-${index}"></div></div>
                </div>

                <div class="combat-stats">
                    <span id="hero-hp-text-${index}">0/0</span>
                    <span id="hero-power-text-${index}">0</span>
                </div>
            `;

            container.appendChild(slot);
        });
    },

    // --------------------------------------------------------------
    // RENDER ENEMIES
    // --------------------------------------------------------------
    _renderEnemies() {
        const container = document.getElementById("combat-enemy-panel");
        container.innerHTML = "";

        this.enemies.forEach((enemy, index) => {
            const portrait = enemy.portrait || `assets/portraits/enemies/${enemy.id}.png`;

            const slot = document.createElement("div");
            slot.className = "enemy-slot";

            slot.innerHTML = `
                <img class="combat-portrait" src="${portrait}">

                <div class="combat-bars">
                    <div class="hp-bar"><div class="hp-fill" id="enemy-hp-${index}"></div></div>
                </div>

                <div class="combat-stats">
                    <span id="enemy-hp-text-${index}">0/0</span>
                </div>
            `;

            container.appendChild(slot);
        });
    },

    // --------------------------------------------------------------
    // UPDATE UI (CALLED BY COMBAT ENGINE)
    // --------------------------------------------------------------
    updateUI() {
        this._updateHeroBars();
        this._updateEnemyBars();
    },

    _updateHeroBars() {
        this.heroes.forEach((hero, index) => {
            const maxHp = hero.maxHp || hero.stats?.health || 1;
            const hpPct = Math.max(0, (hero.hp / maxHp) * 100);

            const hpFill = document.getElementById(`hero-hp-${index}`);
            const hpText = document.getElementById(`hero-hp-text-${index}`);

            if (hpFill) hpFill.style.width = hpPct + "%";
            if (hpText) hpText.textContent = `${hero.hp}/${maxHp}`;

            const maxPower = hero.maxPower || hero.stats?.power || 100;
            const powerPct = Math.max(0, Math.min(100, (hero.power / maxPower) * 100));

            const powerFill = document.getElementById(`hero-power-${index}`);
            const powerText = document.getElementById(`hero-power-text-${index}`);

            if (powerFill) powerFill.style.width = powerPct + "%";
            if (powerText) powerText.textContent = hero.power || 0;
        });
    },

    _updateEnemyBars() {
        this.enemies.forEach((enemy, index) => {
            const maxHp = enemy.maxHp || enemy.stats?.health || 1;
            const hpPct = Math.max(0, (enemy.hp / maxHp) * 100);

            const hpFill = document.getElementById(`enemy-hp-${index}`);
            const hpText = document.getElementById(`enemy-hp-text-${index}`);

            if (hpFill) hpFill.style.width = hpPct + "%";
            if (hpText) hpText.textContent = `${enemy.hp}/${maxHp}`;
        });
    },

    // --------------------------------------------------------------
    // HERO ACTION SELECTION
    // --------------------------------------------------------------
    requestHeroAction(hero, abilities, callback) {
        const bar = document.getElementById("combat-ability-bar");
        if (!bar) {
            console.warn("[QuestCombatUI] combat-ability-bar missing");
            return callback("attack");
        }

        bar.innerHTML = "";

        const cooldowns = hero._cooldowns || {};

        abilities.forEach(({ key, def }) => {
            const btn = document.createElement("button");
            btn.className = "ability-button";

            const cd = cooldowns[key] || 0;
            const cost = def.cost || 0;
            const canAfford = (hero.power || 0) >= cost;
            const onCd = cd > 0;

            btn.textContent = `${def.name}${cost ? ` (${cost})` : ""}${onCd ? ` [CD:${cd}]` : ""}`;

            if (!canAfford || onCd) {
                btn.disabled = true;
                btn.classList.add("ability-disabled");
            }

            btn.onclick = () => {
                if (btn.disabled) return;
                bar.innerHTML = "";
                callback(key);
            };

            bar.appendChild(btn);
        });
    },

    // --------------------------------------------------------------
    // LOGGING
    // --------------------------------------------------------------
    log(text) {
        if (!this.logEl) return;

        const div = document.createElement("div");
        div.textContent = text;
        this.logEl.appendChild(div);

        this.logEl.scrollTop = this.logEl.scrollHeight;
    },

    _clearLog() {
        if (this.logEl) this.logEl.innerHTML = "";
    },

    // --------------------------------------------------------------
    // RESULT BANNER
    // --------------------------------------------------------------
    showResult(result) {
        if (!this.resultBannerEl) return;

        if (result === "victory") {
            this.resultBannerEl.textContent = "Victory!";
            this.resultBannerEl.className = "victory";
        } else {
            this.resultBannerEl.textContent = "Defeat...";
            this.resultBannerEl.className = "defeat";
        }
    },

    _hideResult() {
        if (this.resultBannerEl) {
            this.resultBannerEl.textContent = "";
            this.resultBannerEl.className = "";
        }
    },

    // ======================================================================
    // COMBAT END HANDLERS — CLEAN + UNIFIED WITH GAMEENGINE PLAYER
    // ======================================================================
    onVictory() {
        this.showResult("victory");

        // ⭐ Use the real game player
        const player = window.GameEngine?.state?.player;

        if (!player) {
            console.warn("[QuestCombatUI] GameEngine.state.player missing — cannot apply rewards");
            this._showRewards(this.quest?.rewards || {});
            this._showExitButton();
            return;
        }

        const r = this.quest?.rewards || {};

        // ⭐ Apply gold + xp
        player.resources = player.resources || {};
        player.resources.gold = (player.resources.gold || 0) + (r.gold || 0);
        player.resources.xp   = (player.resources.xp   || 0) + (r.xp   || 0);

        // ⭐ Apply hero XP
        this.heroes.forEach(hero => {
            hero.xp = (hero.xp || 0) + (r.heroXp || 0);
        });

        // ⭐ Apply gear
        if (r.gear) {
            player.inventory = player.inventory || [];
            if (Array.isArray(r.gear)) {
                player.inventory.push(...r.gear);
            } else {
                player.inventory.push(r.gear);
            }
        }

        // ⭐ Save
        if (window.SaveSystem) window.SaveSystem.save();

        // ⭐ UI
        this._showRewards(r);
        this._showExitButton();
    },

    onDefeat() {
        this.showResult("defeat");
        this._showExitButton();
    },

    _showRewards(rewards) {
        const bar = document.getElementById("combat-ability-bar");
        if (!bar) return;

        bar.innerHTML = "";

        const box = document.createElement("div");
        box.className = "reward-box";

        box.innerHTML = `
            <div class="reward-title">Quest Rewards</div>
            <div class="reward-line">Gold: <span>${rewards.gold || 0}</span></div>
            <div class="reward-line">XP: <span>${rewards.xp || 0}</span></div>
            <div class="reward-line">Hero XP: <span>${rewards.heroXp || 0}</span></div>
            <div class="reward-line">Gear: <span>${rewards.gear || "None"}</span></div>
        `;

        bar.appendChild(box);
    },

    _showExitButton() {
        const bar = document.getElementById("combat-ability-bar");
        if (!bar) return;

        const btn = document.createElement("button");
        btn.className = "ability-button exit-button";
        btn.textContent = "Return to Quests";

        btn.onclick = () => {
            window.PanelManager.show("questsPanel");
        };

        bar.appendChild(btn);
    }
};
