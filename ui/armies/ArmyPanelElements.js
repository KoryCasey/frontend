// ============================================================
// SHADOWSKINGS — ARMY PANEL ELEMENT CACHE
// ============================================================

const ArmyPanelElements = {

    cache() {
        this.root           = document.getElementById("armies-panel");
        this.refreshBtn     = document.getElementById("army-refresh-btn");

        this.troopSummary   = document.getElementById("army-troop-summary");
        this.agentSummary   = document.getElementById("army-agent-summary");
        this.heroSummary    = document.getElementById("army-hero-summary");
        this.missions       = document.getElementById("army-missions");
        this.strength       = document.getElementById("army-strength");
        this.upkeep         = document.getElementById("army-upkeep");

        this.actionsRoot    = document.getElementById("army-actions");
        this.recallHeroes   = document.getElementById("army-recall-heroes-btn");
        this.recallAgents   = document.getElementById("army-recall-agents-btn");
        this.cleanupBtn     = document.getElementById("army-cleanup-btn");
    }
};

window.ArmyPanelElements = ArmyPanelElements;
