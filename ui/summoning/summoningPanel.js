// ============================================================
// SHADOWSKINGS — SUMMONING PANEL UI
// Displays unlocked summons, stats, and summon/dismiss actions
// ============================================================

const SummoningPanel = {

    panelId: "summoningPanel",

    init() {
        this.root = document.getElementById(this.panelId);
        this.listEl = document.getElementById("summonList");
        this.detailsEl = document.getElementById("summonDetails");

        this.nameEl = document.getElementById("summonName");
        this.elementEl = document.getElementById("summonElement");
        this.statsEl = document.getElementById("summonStats");
        this.costsEl = document.getElementById("summonCosts");

        this.summonBtn = document.getElementById("summonButton");
        this.dismissBtn = document.getElementById("dismissButton");

        this.summonBtn.addEventListener("click", () => this.handleSummon());
        this.dismissBtn.addEventListener("click", () => this.handleDismiss());

        EventBus.on("playerUpdated", () => this.render());
        EventBus.on("summonCreated", () => this.render());
        EventBus.on("summonDismissed", () => this.render());
    },

    show() {
        this.render();
        this.root.classList.remove("hidden");
    },

    hide() {
        this.root.classList.add("hidden");
    },

    // ========================================================
    // RENDER LIST OF SUMMONS
    // ========================================================
    render() {
        const defs = GameEngine.state.data.summons?.summons || [];
        const player = GameEngine.state.player;

        this.listEl.innerHTML = "";

        defs.forEach(def => {
            const unlocked = SummoningEngine.isSummonUnlocked(player, def.id);
            const owned = player.summons?.find(s => s.id === def.id);

            const el = document.createElement("div");
            el.className = "summon-entry";

            el.innerHTML = `
                <div class="summon-name">${def.name}</div>
                <div class="summon-tier">Tier ${def.tier}</div>
                <div class="summon-status ${unlocked ? "unlocked" : "locked"}">
                    ${unlocked ? (owned ? `Owned: ${owned.count}` : "Unlocked") : "Locked"}
                </div>
            `;

            el.addEventListener("click", () => this.showDetails(def));
            this.listEl.appendChild(el);
        });
    },

    // ========================================================
    // DETAILS PANEL
    // ========================================================
    showDetails(def) {
        const player = GameEngine.state.player;
        const owned = player.summons?.find(s => s.id === def.id);

        this.selected = def;

        this.nameEl.textContent = def.name;
        this.elementEl.textContent = `Element: ${def.element}`;
        this.statsEl.textContent = `ATK ${def.attack} | DEF ${def.defense} | Power ${def.power}`;
        this.costsEl.textContent = `Cost: ${def.summonMana} Mana, ${def.summonGold} Gold`;

        this.summonBtn.classList.toggle("hidden", !SummoningEngine.isSummonUnlocked(player, def.id));
        this.dismissBtn.classList.toggle("hidden", !owned);

        this.detailsEl.classList.remove("hidden");
    },

    // ========================================================
    // SUMMON / DISMISS ACTIONS
    // ========================================================
    handleSummon() {
        const player = GameEngine.state.player;
        const def = this.selected;

        const result = SummoningEngine.summon(player, def.id);

        if (!result.success) {
            alert(result.error);
            return;
        }

        EventBus.emit("playerUpdated", player);
        this.render();
        this.showDetails(def);
    },

    handleDismiss() {
        const player = GameEngine.state.player;
        const def = this.selected;

        SummoningEngine.dismiss(player, def.id);

        EventBus.emit("playerUpdated", player);
        this.render();
        this.showDetails(def);
    }
};

// ============================================================
// PANEL REGISTRATION
// ============================================================
PanelManager.registerPanel("summoningPanel", SummoningPanel);
