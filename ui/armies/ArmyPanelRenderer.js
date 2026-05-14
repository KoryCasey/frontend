// ============================================================
// SHADOWSKINGS — ARMY PANEL RENDERER
// ============================================================

const ArmyPanelRenderer = {

    renderTroops(troopData) {
        const el = ArmyPanelElements.troopSummary;
        if (!el) return;

        if (!troopData || troopData.length === 0) {
            el.innerHTML = `<div class="army-empty">No troop data available.</div>`;
            return;
        }

        el.innerHTML = `
            <div class="army-grid">
                ${troopData.map(t => `
                    <div class="army-stat-line">
                        <span class="army-stat-label">${t.label}</span>
                        <span class="army-stat-value">${t.count}</span>
                    </div>
                `).join("")}
            </div>
        `;
    },

    renderAgents(agentData) {
        const el = ArmyPanelElements.agentSummary;
        if (!el) return;

        if (!agentData) {
            el.innerHTML = `<div class="army-empty">No agent data available.</div>`;
            return;
        }

        el.innerHTML = `
            <div class="army-grid">
                <div class="army-stat-line">
                    <span class="army-stat-label">Thieves</span>
                    <span class="army-stat-value">
                        ${agentData.thievesTotal} total
                        <span class="army-tag">Available: ${agentData.thievesAvailable}</span>
                    </span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Saboteurs</span>
                    <span class="army-stat-value">
                        ${agentData.saboteursTotal} total
                        <span class="army-tag">Available: ${agentData.saboteursAvailable}</span>
                    </span>
                </div>
            </div>
        `;
    },

    renderHeroes(heroData) {
        const el = ArmyPanelElements.heroSummary;
        if (!el) return;

        if (!heroData) {
            el.innerHTML = `<div class="army-empty">No hero data available.</div>`;
            return;
        }

        el.innerHTML = `
            <div class="army-grid">
                <div class="army-stat-line">
                    <span class="army-stat-label">Total Heroes</span>
                    <span class="army-stat-value">${heroData.total}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Available</span>
                    <span class="army-stat-value">${heroData.available}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">On Missions</span>
                    <span class="army-stat-value">${heroData.busy}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Returning</span>
                    <span class="army-stat-value">${heroData.returning}</span>
                </div>
            </div>
        `;
    },

    renderMissions(missions) {
        const el = ArmyPanelElements.missions;
        if (!el) return;

        if (!missions || missions.length === 0) {
            el.innerHTML = `<div class="army-empty">No active missions.</div>`;
            return;
        }

        el.innerHTML = missions.map(m => `
            <div class="army-mission-entry">
                <div class="army-mission-title">
                    ${m.type} — ${m.leaderName || "Unknown Leader"}
                    <span class="army-tag">${m.status}</span>
                </div>
                <div class="army-mission-meta">
                    ETA: ${m.etaText} • From (${m.fromX}, ${m.fromY}) → To (${m.toX}, ${m.toY})
                </div>
            </div>
        `).join("");
    },

    renderStrength(strength) {
        const el = ArmyPanelElements.strength;
        if (!el) return;

        if (!strength) {
            el.innerHTML = `<div class="army-empty">No strength data available.</div>`;
            return;
        }

        el.innerHTML = `
            <div class="army-grid">
                <div class="army-stat-line">
                    <span class="army-stat-label">Total Attack</span>
                    <span class="army-stat-value">${strength.attack}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Total Defense</span>
                    <span class="army-stat-value">${strength.defense}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Average Speed</span>
                    <span class="army-stat-value">${strength.speed}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Elements</span>
                    <span class="army-stat-value">
                        Fire ${strength.elements.fire} • Frost ${strength.elements.frost} •
                        Storm ${strength.elements.storm} • Shadow ${strength.elements.shadow} •
                        Holy ${strength.elements.holy}
                    </span>
                </div>
            </div>
        `;
    },

    renderUpkeep(upkeep) {
        const el = ArmyPanelElements.upkeep;
        if (!el) return;

        if (!upkeep) {
            el.innerHTML = `<div class="army-empty">No upkeep data available.</div>`;
            return;
        }

        el.innerHTML = `
            <div class="army-grid">
                <div class="army-stat-line">
                    <span class="army-stat-label">Gold Upkeep</span>
                    <span class="army-stat-value">${upkeep.gold}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Mana Upkeep</span>
                    <span class="army-stat-value">${upkeep.mana}</span>
                </div>
                <div class="army-stat-line">
                    <span class="army-stat-label">Food Upkeep</span>
                    <span class="army-stat-value">${upkeep.food}</span>
                </div>
            </div>
        `;
    }
};

window.ArmyPanelRenderer = ArmyPanelRenderer;
