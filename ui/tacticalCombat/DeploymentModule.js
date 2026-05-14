// ============================================================
// SHADOWSKINGS — DEPLOYMENT MODULE (GROUPED SPECIALIZED STACKS)
// Left base troop list + right assignment with stacks
// ============================================================

window.DeploymentModule = {

    raceTroops: [],
    listEl: null,
    assignEl: null,
    selectedBase: null,

    init(raceTroops) {
        this.raceTroops = raceTroops || [];

        this.listEl = document.getElementById("tac-ops-troop-list");
        this.assignEl = document.getElementById("tac-ops-assignment");

        if (!this.listEl || !this.assignEl) {
            console.error("DeploymentModule: Missing DOM elements");
            return;
        }

        this.renderList();
    },

    refresh(raceTroops) {
        if (raceTroops) {
            this.raceTroops = raceTroops;
        }
        this.renderList();
        if (this.selectedBase) {
            this.selectTroop(this.selectedBase);
        }
    },

    renderList() {
        this.listEl.innerHTML = "";

        const player = GameEngine.state.player;
        const playerTroops = (player && Array.isArray(player.troops)) ? player.troops : [];

        this.raceTroops.forEach(t => {
            const baseName = t.name;

            const totalOwned = playerTroops
                .filter(st => st.baseName === baseName || st.name === baseName)
                .reduce((sum, st) => sum + (st.amount || 0), 0);

            const card = document.createElement("div");
            card.className = "deployment-troop-card";

            card.innerHTML = `
                <div class="dtc-name">${t.name}</div>
                <div class="dtc-count">Owned: ${totalOwned}</div>
            `;

            card.addEventListener("click", () => this.selectTroop(t));

            this.listEl.appendChild(card);
        });
    },

    selectTroop(t) {
        this.selectedBase = t;

        const player = GameEngine.state.player;
        const playerTroops = (player && Array.isArray(player.troops)) ? player.troops : [];

        const baseName = t.name;

        const specializedStacks = playerTroops
            .filter(st => st.baseName === baseName && st.boosts)
            .slice()
            .sort((a, b) => {
                const maxA = this.getHighestBoost(a.boosts);
                const maxB = this.getHighestBoost(b.boosts);
                return maxB - maxA;
            });

        const baseStats = t.baseStats || {};
        const baseAttack = baseStats.attack || 0;
        const baseDefense = baseStats.defense || 0;
        const baseSpeed = baseStats.speed || 0;
        const baseMagic = baseStats.magicPower || 0;

        let stacksHtml = "";

        if (specializedStacks.length > 0) {
            stacksHtml += `<div class="dac-subheader">Specialized Stacks</div>`;
            specializedStacks.forEach(st => {
                const boosts = st.boosts || {};
                const atkPct = boosts.attack || 0;
                const defPct = boosts.defense || 0;
                const hpPct = boosts.health || 0;
                const spdPct = boosts.speed || 0;
                const magPct = boosts.magic || 0;

                const fs = st.finalStats || {};
                const fAtk = fs.attack || baseAttack;
                const fDef = fs.defense || baseDefense;
                const fHp = fs.health || 0;
                const fSpd = fs.speed || baseSpeed;
                const fMag = fs.magicPower || baseMagic;

                stacksHtml += `
                    <div class="dac-stack-row">
                        <div class="dac-stack-header">
                            <span class="dac-stack-name">${st.name}</span>
                            <span class="dac-stack-owned">Owned: ${st.amount}</span>
                        </div>
                        <div class="dac-stack-stats">
                            <div>ATK: ${baseAttack} → ${fAtk} (+${atkPct}%)</div>
                            <div>DEF: ${baseDefense} → ${fDef} (+${defPct}%)</div>
                            <div>HP: ${fHp} (+${hpPct}%)</div>
                            <div>SPD: ${baseSpeed} → ${fSpd} (+${spdPct}%)</div>
                            <div>MAG: ${baseMagic} → ${fMag} (+${magPct}%)</div>
                        </div>
                        <div class="dac-stack-actions">
                            <label>Send Amount</label>
                            <input type="number" min="1" max="${st.amount}" value="1" data-stack-id="${st.id}">
                            <button class="btn-deploy-assign" data-stack-id="${st.id}">Assign Mission</button>
                        </div>
                    </div>
                `;
            });
        } else {
            stacksHtml += `<div class="dac-subheader">No specialized stacks yet.</div>`;
        }

        this.assignEl.innerHTML = `
            <div class="deployment-assignment-card">
                <h3>${t.name}</h3>

                <div class="dac-section">
                    <h4>Base Stats</h4>
                    <ul class="dac-stats">
                        <li>Attack: ${baseAttack}</li>
                        <li>Defense: ${baseDefense}</li>
                        <li>Speed: ${baseSpeed}</li>
                        <li>Magic: ${baseMagic}</li>
                    </ul>
                </div>

                <div class="dac-section">
                    ${stacksHtml}
                </div>
            </div>
        `;

        const buttons = this.assignEl.querySelectorAll(".btn-deploy-assign");
        buttons.forEach(btn => {
            btn.addEventListener("click", () => {
                const stackId = btn.getAttribute("data-stack-id");
                const input = this.assignEl.querySelector(`input[data-stack-id="${stackId}"]`);
                const amount = Math.max(1, parseInt(input.value, 10) || 1);

                const stack = playerTroops.find(st => st.id === stackId);
                if (!stack) return;

                if (amount > stack.amount) {
                    input.value = stack.amount;
                    return;
                }

                // Here you would hook into your mission/ops system.
                // For now, just reduce the amount locally.
                stack.amount -= amount;
                if (stack.amount < 0) stack.amount = 0;

                this.selectTroop(t);
                this.renderList();
            });
        });
    },

    getHighestBoost(boosts) {
        if (!boosts) return 0;
        const vals = [
            boosts.attack || 0,
            boosts.defense || 0,
            boosts.health || 0,
            boosts.speed || 0,
            boosts.magic || 0
        ];
        return Math.max(...vals);
    }
};
