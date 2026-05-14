// ============================================================
// SHADOWSKINGS — ARMIES PANEL (FINAL CLEAN VERSION)
// ============================================================

window.armiesPanel = {

    init() {
        ArmyPanelElements.cache();
        this.bindActions();
        this.refresh();
    },

    onOpen() {
        ArmyPanelElements.cache();
        this.refresh();
    },

    onShow() {
        ArmyPanelElements.cache();
        this.refresh();
    },

    bindActions() {
        if (ArmyPanelElements.refreshBtn) {
            ArmyPanelElements.refreshBtn.onclick = () => this.refresh();
        }

        if (ArmyPanelElements.recallHeroes) {
            ArmyPanelElements.recallHeroes.onclick = () => this.recallHeroes();
        }

        if (ArmyPanelElements.recallAgents) {
            ArmyPanelElements.recallAgents.onclick = () => this.recallAgents();
        }

        if (ArmyPanelElements.cleanupBtn) {
            ArmyPanelElements.cleanupBtn.onclick = () => this.cleanupEmptyStacks();
        }
    },

    refresh() {
        const player = GameEngine?.state?.player || {};

        const troopData = this.buildTroopSummary(player);
        const agentData = this.buildAgentSummary(player);
        const heroData = this.buildHeroSummary(player);
        const missions = this.buildMissionList();
        const strength = this.buildStrengthSummary(player);
        const upkeep = this.buildUpkeepSummary(player);

        ArmyPanelRenderer.renderTroops(troopData);
        ArmyPanelRenderer.renderAgents(agentData);
        ArmyPanelRenderer.renderHeroes(heroData);
        ArmyPanelRenderer.renderMissions(missions);
        ArmyPanelRenderer.renderStrength(strength);
        ArmyPanelRenderer.renderUpkeep(upkeep);
    },

    // ------------------------------------------------------------
    // TROOP SUMMARY
    // ------------------------------------------------------------
    buildTroopSummary(player) {
        const troops = player.troops || [];
        if (!Array.isArray(troops) || troops.length === 0) return [];

        const buckets = {
            infantry: 0,
            cavalry: 0,
            ranged: 0,
            siege: 0,
            special: 0
        };

        troops.forEach(t => {
            const kind = t.category || t.type || "special";
            const qty = t.quantity || 0;

            if (kind === "infantry") buckets.infantry += qty;
            else if (kind === "cavalry") buckets.cavalry += qty;
            else if (kind === "ranged") buckets.ranged += qty;
            else if (kind === "siege") buckets.siege += qty;
            else buckets.special += qty;
        });

        return [
            { label: "Infantry", count: buckets.infantry },
            { label: "Cavalry", count: buckets.cavalry },
            { label: "Ranged", count: buckets.ranged },
            { label: "Siege", count: buckets.siege },
            { label: "Special", count: buckets.special }
        ];
    },

    // ------------------------------------------------------------
    // AGENT SUMMARY
    // ------------------------------------------------------------
    buildAgentSummary(player) {
        const agents = player.agents || [];
        if (!Array.isArray(agents)) return null;

        let thievesTotal = 0, thievesAvailable = 0;
        let sabTotal = 0, sabAvailable = 0;

        agents.forEach(a => {
            const kind = a.kind || a.type || a.category;
            const busy = !!a.busy;

            if (kind === "Thief" || kind === "thief") {
                thievesTotal++;
                if (!busy) thievesAvailable++;
            } else if (kind === "Saboteur" || kind === "saboteur") {
                sabTotal++;
                if (!busy) sabAvailable++;
            }
        });

        return {
            thievesTotal,
            thievesAvailable,
            saboteursTotal: sabTotal,
            saboteursAvailable: sabAvailable
        };
    },

    // ------------------------------------------------------------
    // HERO SUMMARY
    // ------------------------------------------------------------
    buildHeroSummary(player) {
        const heroes = player.heroes || [];
        if (!Array.isArray(heroes)) return null;

        let total = heroes.length;
        let available = 0, busy = 0, returning = 0;

        heroes.forEach(h => {
            if (h.returning) returning++;
            else if (h.busy) busy++;
            else available++;
        });

        return { total, available, busy, returning };
    },

    // ------------------------------------------------------------
    // MISSIONS
    // ------------------------------------------------------------
    buildMissionList() {
        const missions = (window.MapUnits && MapUnits.activeMissions) || [];
        if (!Array.isArray(missions)) return [];

        const now = Date.now();

        return missions.map(m => {
            const etaMs = (m.arrivalTime || m.eta || now) - now;
            const etaMinutes = Math.max(0, Math.round(etaMs / 60000));

            return {
                type: m.type || "Unknown",
                leaderName: m.leaderName || (m.hero && m.hero.name) || (m.agent && m.agent.name),
                status: m.status || (etaMinutes === 0 ? "Arriving" : "En route"),
                etaText: etaMinutes === 0 ? "Now" : `${etaMinutes} min`,
                fromX: m.fromX ?? "?",
                fromY: m.fromY ?? "?",
                toX: m.toX ?? "?",
                toY: m.toY ?? "?"
            };
        });
    },

    // ------------------------------------------------------------
    // ARMY STRENGTH
    // ------------------------------------------------------------
    buildStrengthSummary(player) {
        const troops = player.troops || [];
        if (!Array.isArray(troops) || troops.length === 0) return null;

        let attack = 0, defense = 0, speedTotal = 0, speedCount = 0;
        const elements = { fire: 0, frost: 0, storm: 0, shadow: 0, holy: 0 };

        troops.forEach(t => {
            const qty = t.quantity || 0;
            attack += (t.attack || 0) * qty;
            defense += (t.defense || 0) * qty;

            if (t.speed) {
                speedTotal += t.speed;
                speedCount++;
            }

            const el = t.element || t.damageType;
            if (el === "fire") elements.fire += qty;
            else if (el === "frost") elements.frost += qty;
            else if (el === "storm") elements.storm += qty;
            else if (el === "shadow") elements.shadow += qty;
            else if (el === "holy") elements.holy += qty;
        });

        return {
            attack,
            defense,
            speed: speedCount ? Math.round(speedTotal / speedCount) : 0,
            elements
        };
    },

    // ------------------------------------------------------------
    // UPKEEP
    // ------------------------------------------------------------
    buildUpkeepSummary(player) {
        const upkeep = player.upkeep || {};
        return {
            gold: upkeep.gold ?? 0,
            mana: upkeep.mana ?? 0,
            food: upkeep.food ?? 0
        };
    },

    // ------------------------------------------------------------
    // ACTIONS
    // ------------------------------------------------------------
    recallHeroes() {
        if (!GameEngine?.state?.player?.heroes) return;
        GameEngine.state.player.heroes.forEach(h => {
            if (h.busy) h.returning = true;
        });
        SaveSystem.savePlayer();
        this.refresh();
    },

    recallAgents() {
        if (!GameEngine?.state?.player?.agents) return;
        GameEngine.state.player.agents.forEach(a => {
            if (a.busy) a.returning = true;
        });
        SaveSystem.savePlayer();
        this.refresh();
    },

    cleanupEmptyStacks() {
        const player = GameEngine?.state?.player;
        if (!player || !Array.isArray(player.troops)) return;

        player.troops = player.troops.filter(t => (t.quantity || 0) > 0);
        SaveSystem.savePlayer();
        this.refresh();
    }
};

// Register with PanelManager
PanelManager.registerPanel("armiesPanel", window.armiesPanel);
