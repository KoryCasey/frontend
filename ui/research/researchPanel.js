/* ============================================================
   SHADOWSKINGS — RESEARCH PANEL (FINAL CLEAN VERSION)
   + Close Button Support
   ============================================================ */

window.researchPanel = {

    panelId: "researchPanel",
    container: null,
    tree: null,
    activePillar: null,

    /* --------------------------------------------------------
       CLOSE BUTTON SUPPORT
       -------------------------------------------------------- */
    close() {
        PanelManager.close(this.panelId);
    },

    /* --------------------------------------------------------
       INIT
       -------------------------------------------------------- */
    async init() {
        this.container = document.getElementById("researchPanelContainer");

        // Load research tree from GameEngine
        this.tree = GameEngine.getResearchTree();

        if (!this.tree || !this.tree.pillars) {
            console.error("Research tree missing or invalid.");
            return;
        }

        // Default pillar = first pillar
        const keys = Object.keys(this.tree.pillars);
        this.activePillar = keys.length > 0 ? keys[0] : null;

        // Listen for research updates
        EventBus.on("researchUpdated", () => this.render());

        this.render();
    },

    /* --------------------------------------------------------
       RENDER ROOT
       -------------------------------------------------------- */
    render() {
        if (!this.container) return;

        this.container.innerHTML = "";

        this.renderPillarTabs();
        this.renderNodeList();
        this.renderActiveResearch();
    },

    /* --------------------------------------------------------
       PILLAR TABS
       -------------------------------------------------------- */
    renderPillarTabs() {
        const tabs = document.createElement("div");
        tabs.className = "research-pillars";

        for (const [pillarId, pillar] of Object.entries(this.tree.pillars)) {
            const tab = document.createElement("div");
            tab.className = "pillar-tab";
            if (pillarId === this.activePillar) tab.classList.add("active");

            tab.textContent = pillar.name;

            tab.onclick = () => {
                this.activePillar = pillarId;
                this.render();
            };

            tabs.appendChild(tab);
        }

        this.container.appendChild(tabs);
    },

    /* --------------------------------------------------------
       NODE LIST
       -------------------------------------------------------- */
    renderNodeList() {
        const pillar = this.tree.pillars[this.activePillar];
        if (!pillar) return;

        const list = document.createElement("div");
        list.className = "research-node-list";

        for (const node of pillar.nodes) {
            const nodeEl = document.createElement("div");
            nodeEl.className = "research-node";

            const completed = GameEngine.isResearchCompleted(node.id);
            const active = GameEngine.isResearching(node.id);
            const unlocked = this.requirementsMet(node);

            if (completed) nodeEl.classList.add("completed");
            if (active) nodeEl.classList.add("researching");
            if (!unlocked && !completed) nodeEl.classList.add("locked");

            // Title
            const title = document.createElement("div");
            title.className = "research-node-title";
            title.textContent = node.name;
            nodeEl.appendChild(title);

            // Description
            const desc = document.createElement("div");
            desc.className = "research-node-desc";
            desc.textContent = node.description || "";
            nodeEl.appendChild(desc);

            // Effects
            const effects = document.createElement("div");
            effects.className = "research-node-effects";
            effects.textContent = this.formatEffects(node.effects);
            nodeEl.appendChild(effects);

            // Button
            if (!completed && !active && unlocked) {
                const btn = document.createElement("button");
                btn.className = "research-start-btn";
                btn.textContent = "Start Research";
                btn.onclick = () => {
                    GameEngine.startResearch(node.id, node.timeSeconds);
                };
                nodeEl.appendChild(btn);
            }

            list.appendChild(nodeEl);
        }

        this.container.appendChild(list);
    },

    /* --------------------------------------------------------
       ACTIVE RESEARCH BOX
       -------------------------------------------------------- */
    renderActiveResearch() {
        const state = GameEngine.state.player?.research;
        if (!state || !state.active) return;

        const box = document.createElement("div");
        box.className = "research-active-box";

        const title = document.createElement("div");
        title.className = "research-active-title";
        title.textContent = "Research In Progress";
        box.appendChild(title);

        const progress = document.createElement("div");
        progress.className = "research-active-progress";

        const active = state.active;
        const now = Date.now();
        const remaining = Math.max(0, active.endsAt - now);
        const minutes = Math.ceil(remaining / 60000);

        progress.textContent = `${active.id} — ${minutes}m remaining`;
        box.appendChild(progress);

        this.container.appendChild(box);
    },

    /* --------------------------------------------------------
       HELPERS
       -------------------------------------------------------- */
    requirementsMet(node) {
        if (!node.requires) return true;
        return node.requires.every(id => GameEngine.isResearchCompleted(id));
    },

    formatEffects(effects) {
        if (!effects) return "";
        return Object.entries(effects)
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ");
    }
};

/* ------------------------------------------------------------
   REGISTER WITH PANEL MANAGER
   ------------------------------------------------------------ */
PanelManager.registerPanel("researchPanel", window.researchPanel);
