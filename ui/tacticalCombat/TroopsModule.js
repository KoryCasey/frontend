// ============================================================
// SHADOWSKINGS — TROOPS MODULE (UNIFIED ARMY + AGENTS + HEROES)
// Displays:
//   • Race troop templates
//   • Thief/Saboteur templates
//   • Specialized stacks from player.troops
//   • Hero entries (non-trainable, but visible)
// ============================================================

window.TroopsModule = {

    raceTroops: [],
    root: null,

    init(raceTroops) {
        this.raceTroops = raceTroops || [];
        this.root = document.getElementById("tac-troops-grid");

        if (!this.root) {
            console.error("TroopsModule: tac-troops-grid missing");
            return;
        }

        if (!Array.isArray(GameEngine.state.army)) {
            GameEngine.state.army = [];
        }

        this.render();
    },

    refresh(raceTroops) {
        if (raceTroops) this.raceTroops = raceTroops;
        if (!Array.isArray(GameEngine.state.army)) GameEngine.state.army = [];
        this.render();
    },

    // ============================================================
    // RENDER ALL TROOPS
    // ============================================================
    render() {
        this.root.innerHTML = "";

        const army = GameEngine.state.army;

        // ------------------------------------------------------------
        // HEROES SECTION (non-trainable, but visible in Troops tab)
        // ------------------------------------------------------------
        const heroes = army.filter(st => st.category === "Hero");

        if (heroes.length > 0) {
            const heroHeader = document.createElement("div");
            heroHeader.className = "tac-section-header";
            heroHeader.innerHTML = `<h2>Heroes</h2>`;
            this.root.appendChild(heroHeader);

            heroes.forEach(h => {
                const card = document.createElement("div");
                card.className = "tac-troop-card";

                const fs = h.finalStats || {};

                card.innerHTML = `
                    <div class="tac-troop-left">
                        <div class="tac-troop-name">${h.name}</div>
                        <div class="tac-troop-tier">Unique</div>
                        <div class="tac-troop-category">Hero</div>
                    </div>

                    <div class="tac-troop-stats">
                        <div>ATK: ${fs.attack || 0}</div>
                        <div>DEF: ${fs.defense || 0}</div>
                        <div>SPD: ${fs.speed || 0}</div>
                    </div>

                    <div class="tac-troop-costs">
                        <div>—</div>
                        <div>—</div>
                    </div>
                `;

                this.root.appendChild(card);
            });
        }

        // ------------------------------------------------------------
        // RACE TROOPS + THIEF/SABOTEUR TEMPLATES
        // ------------------------------------------------------------
        const templateHeader = document.createElement("div");
        templateHeader.className = "tac-section-header";
        templateHeader.innerHTML = `<h2>Troop Types</h2>`;
        this.root.appendChild(templateHeader);

        this.raceTroops.forEach(t => {
            const baseName = t.name;

            // Find specialized stacks belonging to this troop type
            const stacks = army
                .filter(st => st.baseName === baseName)
                .sort((a, b) => this.getHighestBoost(b.boosts) - this.getHighestBoost(a.boosts));

            const card = document.createElement("div");
            card.className = "tac-troop-card";

            const baseStats = t.baseStats || {};

            let specializedHtml = "";

            if (stacks.length > 0) {
                specializedHtml += `<div class="tac-special-header">Specialized Stacks</div>`;
                stacks.forEach(st => {
                    const fs = st.finalStats || {};
                    const boosts = st.boosts || {};

                    specializedHtml += `
                        <div class="tac-special-row">
                            <div class="tac-special-name">${st.name} (${st.quantity})</div>
                            <div class="tac-special-stats">
                                <div>ATK: ${baseStats.attack} → ${fs.attack} (+${boosts.attack || 0}%)</div>
                                <div>DEF: ${baseStats.defense} → ${fs.defense} (+${boosts.defense || 0}%)</div>
                                <div>HP: ${fs.health || 0} (+${boosts.health || 0}%)</div>
                                <div>SPD: ${baseStats.speed} → ${fs.speed} (+${boosts.speed || 0}%)</div>
                                <div>MAG: ${baseStats.magicPower} → ${fs.magicPower} (+${boosts.magic || 0}%)</div>
                            </div>
                        </div>
                    `;
                });
            }

            card.innerHTML = `
                <div class="tac-troop-left">
                    <div class="tac-troop-name">${t.name}</div>
                    <div class="tac-troop-tier">Tier ${t.tier}</div>
                    <div class="tac-troop-category">${t.category}</div>
                </div>

                <div class="tac-troop-stats">
                    <div>ATK: ${baseStats.attack}</div>
                    <div>DEF: ${baseStats.defense}</div>
                    <div>SPD: ${baseStats.speed}</div>
                    <div>MOR: ${baseStats.morale}</div>
                    <div>MAG: ${baseStats.magicPower}</div>
                </div>

                <div class="tac-troop-costs">
                    <div>${t.trainCost.gold} gold</div>
                    <div>${t.trainCost.mana} mana</div>
                </div>

                <div class="tac-troop-special-group">
                    ${specializedHtml}
                </div>
            `;

            this.root.appendChild(card);
        });

        // ------------------------------------------------------------
        // AGENT TEMPLATES (THIEF + SABOTEUR)
        // These are included in raceTroops because you placed them in data/races
        // ------------------------------------------------------------
        const agentTemplates = this.raceTroops.filter(t =>
            t.category === "agent" ||
            t.id === "thief" ||
            t.id === "saboteur"
        );

        if (agentTemplates.length > 0) {
            const agentHeader = document.createElement("div");
            agentHeader.className = "tac-section-header";
            agentHeader.innerHTML = `<h2>Agents</h2>`;
            this.root.appendChild(agentHeader);

            agentTemplates.forEach(t => {
                const baseStats = t.baseStats || {};

                const card = document.createElement("div");
                card.className = "tac-troop-card";

                card.innerHTML = `
                    <div class="tac-troop-left">
                        <div class="tac-troop-name">${t.name}</div>
                        <div class="tac-troop-tier">Tier ${t.tier}</div>
                        <div class="tac-troop-category">${t.category}</div>
                    </div>

                    <div class="tac-troop-stats">
                        <div>ATK: ${baseStats.attack}</div>
                        <div>DEF: ${baseStats.defense}</div>
                        <div>SPD: ${baseStats.speed}</div>
                        <div>MOR: ${baseStats.morale}</div>
                        <div>MAG: ${baseStats.magicPower}</div>
                    </div>

                    <div class="tac-troop-costs">
                        <div>${t.trainCost.gold} gold</div>
                        <div>${t.trainCost.mana} mana</div>
                    </div>
                `;

                this.root.appendChild(card);
            });
        }
    },

    // ============================================================
    // BOOST SORTING
    // ============================================================
    getHighestBoost(boosts) {
        if (!boosts) return 0;
        return Math.max(
            boosts.attack || 0,
            boosts.defense || 0,
            boosts.health || 0,
            boosts.speed || 0,
            boosts.magic || 0
        );
    }
};
