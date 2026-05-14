// ============================================================
// SHADOWSKINGS — TRAINING MODULE (UNIFIED TROOPS + AGENTS)
// Supports:
//   • Race troops
//   • Thieves (from thief.json)
//   • Saboteurs (from saboteur.json)
// Writes stacks into player.troops and saves to backend
// ============================================================

window.TrainingModule = {

    raceTroops: [],
    listEl: null,
    headerEl: null,
    bodyEl: null,
    selectedTemplate: null,

    init(raceTroops) {
        this.raceTroops = raceTroops || [];

        this.listEl = document.getElementById("tac-training-list");
        this.headerEl = document.getElementById("training-selected-name");
        this.bodyEl = document.getElementById("training-details-body");

        if (!this.listEl || !this.headerEl || !this.bodyEl) {
            console.error("TrainingModule: Missing DOM elements");
            return;
        }

        if (!Array.isArray(GameEngine.state.player.troops)) {
            GameEngine.state.player.troops = [];
        }

        this.renderList();
    },

    refresh(raceTroops) {
        if (raceTroops) this.raceTroops = raceTroops;
        this.renderList();
        if (this.selectedTemplate) this.selectTroop(this.selectedTemplate);
    },

    // ============================================================
    // LEFT LIST — SHOW ALL TRAINABLE TROOP TYPES
    // ============================================================
    renderList() {
        this.listEl.innerHTML = "";

        this.raceTroops.forEach(t => {
            const item = document.createElement("div");
            item.className = "training-list-item";
            item.textContent = `${t.name} (Tier ${t.tier})`;
            item.addEventListener("click", () => this.selectTroop(t));
            this.listEl.appendChild(item);
        });
    },

    // ============================================================
    // RIGHT SIDE — TRAINING UI
    // ============================================================
    selectTroop(t) {
        this.selectedTemplate = t;
        this.headerEl.textContent = t.name;

        const player = GameEngine.state.player;
        const resources = player.resources || { gold: 0, mana: 0 };

        const baseStats = t.baseStats || {};
        const baseAttack = baseStats.attack || 0;
        const baseDefense = baseStats.defense || 0;
        const baseSpeed = baseStats.speed || 0;
        const baseHealth = baseStats.health || baseStats.hp || 0;
        const baseMagic = baseStats.magicPower || 0;

        const tierCostPerPercent = this.getTierCostPerPercent(t.tier);

        this.bodyEl.innerHTML = `
            <div class="training-details-section">
                <h3>Train ${t.name}</h3>

                <div class="training-row">
                    <label>Amount to Train</label>
                    <input id="train-amount-input" type="number" min="1" value="1">
                </div>

                <div class="training-sliders">
                    ${this.makeSlider("atk", "Attack")}
                    ${this.makeSlider("def", "Defense")}
                    ${this.makeSlider("hp", "Health")}
                    ${this.makeSlider("spd", "Speed")}
                    ${this.makeSlider("mag", "Magic")}
                </div>

                <div class="training-cost-preview">
                    <div id="training-cost-gold">Gold Cost: 0</div>
                    <div id="training-cost-mana">Mana Cost: 0</div>
                    <div id="training-afford-status"></div>
                </div>

                <div class="training-stats-preview">
                    <h4>Stat Preview</h4>
                    <ul>
                        <li id="stat-preview-atk">Attack: ${baseAttack} → ${baseAttack} (+0%)</li>
                        <li id="stat-preview-def">Defense: ${baseDefense} → ${baseDefense} (+0%)</li>
                        <li id="stat-preview-hp">Health: ${baseHealth} → ${baseHealth} (+0%)</li>
                        <li id="stat-preview-spd">Speed: ${baseSpeed} → ${baseSpeed} (+0%)</li>
                        <li id="stat-preview-mag">Magic: ${baseMagic} → ${baseMagic} (+0%)</li>
                    </ul>
                </div>

                <button id="btn-train-special" class="train-btn-primary">Train Specialized</button>
            </div>
        `;

        const amountInput = document.getElementById("train-amount-input");

        const sliders = {
            atk: document.getElementById("boost-atk"),
            def: document.getElementById("boost-def"),
            hp: document.getElementById("boost-hp"),
            spd: document.getElementById("boost-spd"),
            mag: document.getElementById("boost-mag")
        };

        const sliderVals = {
            atk: document.getElementById("boost-atk-val"),
            def: document.getElementById("boost-def-val"),
            hp: document.getElementById("boost-hp-val"),
            spd: document.getElementById("boost-spd-val"),
            mag: document.getElementById("boost-mag-val")
        };

        const costGoldEl = document.getElementById("training-cost-gold");
        const costManaEl = document.getElementById("training-cost-mana");
        const affordEl = document.getElementById("training-afford-status");

        const statEls = {
            atk: document.getElementById("stat-preview-atk"),
            def: document.getElementById("stat-preview-def"),
            hp: document.getElementById("stat-preview-hp"),
            spd: document.getElementById("stat-preview-spd"),
            mag: document.getElementById("stat-preview-mag")
        };

        const updateUI = () => {
            const amount = Math.max(1, parseInt(amountInput.value) || 1);

            const pct = {
                atk: parseInt(sliders.atk.value) || 0,
                def: parseInt(sliders.def.value) || 0,
                hp: parseInt(sliders.hp.value) || 0,
                spd: parseInt(sliders.spd.value) || 0,
                mag: parseInt(sliders.mag.value) || 0
            };

            sliderVals.atk.textContent = `${pct.atk}%`;
            sliderVals.def.textContent = `${pct.def}%`;
            sliderVals.hp.textContent = `${pct.hp}%`;
            sliderVals.spd.textContent = `${pct.spd}%`;
            sliderVals.mag.textContent = `${pct.mag}%`;

            const perUnitGold = (pct.atk + pct.def + pct.hp + pct.spd) * tierCostPerPercent;
            const perUnitMana = pct.mag * tierCostPerPercent;

            const totalGold = perUnitGold * amount;
            const totalMana = perUnitMana * amount;

            costGoldEl.textContent = `Gold Cost: ${totalGold}`;
            costManaEl.textContent = `Mana Cost: ${totalMana}`;

            const canAfford = resources.gold >= totalGold && resources.mana >= totalMana;

            affordEl.textContent = canAfford ? "You can afford this training." : "Not enough resources.";
            affordEl.className = canAfford ? "training-afford-ok" : "training-afford-bad";

            const finalStats = {
                atk: Math.round(baseAttack * (1 + pct.atk / 100)),
                def: Math.round(baseDefense * (1 + pct.def / 100)),
                hp: Math.round(baseHealth * (1 + pct.hp / 100)),
                spd: Math.round(baseSpeed * (1 + pct.spd / 100)),
                mag: Math.round(baseMagic * (1 + pct.mag / 100))
            };

            statEls.atk.textContent = `Attack: ${baseAttack} → ${finalStats.atk} (+${pct.atk}%)`;
            statEls.def.textContent = `Defense: ${baseDefense} → ${finalStats.def} (+${pct.def}%)`;
            statEls.hp.textContent = `Health: ${baseHealth} → ${finalStats.hp} (+${pct.hp}%)`;
            statEls.spd.textContent = `Speed: ${baseSpeed} → ${finalStats.spd} (+${pct.spd}%)`;
            statEls.mag.textContent = `Magic: ${baseMagic} → ${finalStats.mag} (+${pct.mag}%)`;
        };

        Object.values(sliders).forEach(sl => sl.addEventListener("input", updateUI));
        amountInput.addEventListener("input", updateUI);
        updateUI();

        document.getElementById("btn-train-special").addEventListener("click", async () => {
            const amount = Math.max(1, parseInt(amountInput.value) || 1);

            const pct = {
                atk: parseInt(sliders.atk.value) || 0,
                def: parseInt(sliders.def.value) || 0,
                hp: parseInt(sliders.hp.value) || 0,
                spd: parseInt(sliders.spd.value) || 0,
                mag: parseInt(sliders.mag.value) || 0
            };

            const perUnitGold = (pct.atk + pct.def + pct.hp + pct.spd) * tierCostPerPercent;
            const perUnitMana = pct.mag * tierCostPerPercent;

            const totalGold = perUnitGold * amount;
            const totalMana = perUnitMana * amount;

            if (resources.gold < totalGold || resources.mana < totalMana) {
                affordEl.textContent = "Not enough resources.";
                affordEl.className = "training-afford-bad";
                return;
            }

            resources.gold -= totalGold;
            resources.mana -= totalMana;

            const finalStats = {
                attack: Math.round(baseAttack * (1 + pct.atk / 100)),
                defense: Math.round(baseDefense * (1 + pct.def / 100)),
                health: Math.round(baseHealth * (1 + pct.hp / 100)),
                speed: Math.round(baseSpeed * (1 + pct.spd / 100)),
                magicPower: Math.round(baseMagic * (1 + pct.mag / 100))
            };

            const highestBoost = Math.max(...Object.values(pct));
            const suffix = highestBoost > 0 ? ` +${highestBoost}%` : "";

            const newStack = {
                id: this.generateStackId(t),
                baseName: t.name,
                name: `${t.name}${suffix}`,
                tier: t.tier,
                category: t.category,
                element: t.element,
                quantity: amount,
                baseStats: baseStats,
                finalStats: finalStats,
                boosts: pct,
                source: "trained"
            };

            // Add to local memory
            GameEngine.state.player.troops.push(newStack);

            // Save to backend WITH AUTH HEADER
            try {
                await fetch("https://api.shadowskings.com/api/army/save", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${localStorage.getItem("sk_token")}`
                    },
                    body: JSON.stringify({
                        characterId: GameEngine.state.player._id,
                        troops: GameEngine.state.player.troops
                    })
                });
            } catch (err) {
                console.error("Failed to save troops:", err);
            }

            // Refresh UI
            if (TroopsModule.refresh) TroopsModule.refresh(this.raceTroops);
            if (OperationsModule.refresh) OperationsModule.refresh();

            updateUI();
        });
    },

    // ============================================================
    // SLIDER GENERATOR
    // ============================================================
    makeSlider(key, label) {
        return `
            <div class="training-slider-row">
                <label>${label} %</label>
                <input id="boost-${key}" type="range" min="0" max="100" value="0">
                <span id="boost-${key}-val">0%</span>
            </div>
        `;
    },

    // ============================================================
    // COST PER PERCENT BY TIER
    // ============================================================
    getTierCostPerPercent(tier) {
        return { 1: 5, 2: 10, 3: 20, 4: 40, 5: 100 }[tier] || 10;
    },

    // ============================================================
    // UNIQUE STACK ID
    // ============================================================
    generateStackId(t) {
        return `${t.id}_tier${t.tier}_${Math.floor(Math.random() * 1e9)}`;
    }
};
