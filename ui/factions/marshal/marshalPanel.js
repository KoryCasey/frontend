// ======================================================
// SHADOWSKINGS — MARSHAL PANEL (MODERN, RELOAD-SAFE)
// General → Marshal Election
// ======================================================

const MarshalPanel = {

    panelId: "marshalPanel",

    init() {
        this.cacheElements();
        this.bindElection();
        this.bindButtons();
        this.drawMarshalLines();
        window.addEventListener("resize", () => this.drawMarshalLines());
    },

    // --------------------------------------------------
    // CACHE DOM ELEMENTS
    // --------------------------------------------------
    cacheElements() {
        this.root = document.getElementById("marshal-dashboard");
        this.marshalNameDiv = this.root.querySelector(".marshal-name");
        this.voteSvg = document.getElementById("marshal-vote-lines");
    },

    // --------------------------------------------------
    // ELECTION SYSTEM
    // --------------------------------------------------
    bindElection() {
        ElectionEngine.startElection("marshal", "faction1", "Marshal");

        const generalIcons = this.root.querySelectorAll(".general-icon");

        generalIcons.forEach(icon => {
            icon.onclick = () => {
                ElectionEngine.castVote("marshal");
                this.updateMarshalDisplay();
            };
        });

        this.updateMarshalDisplay();
    },

    updateMarshalDisplay() {
        const playerData = GameEngine.state.player;
        const marshal = playerData?.factionHierarchy?.marshals?.[0] || "";
        this.marshalNameDiv.textContent = marshal;
    },

    // --------------------------------------------------
    // DRAW VOTE LINES (GENERALS → MARSHAL)
    // --------------------------------------------------
    drawMarshalLines() {
        if (!this.voteSvg) return;

        this.voteSvg.innerHTML = "";

        const marshal = this.root.querySelector(".marshal-icon");
        const generals = this.root.querySelectorAll(".general-icon");

        if (!marshal || generals.length === 0) return;

        const mRect = marshal.getBoundingClientRect();

        generals.forEach(gen => {
            const gRect = gen.getBoundingClientRect();

            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

            line.setAttribute("x1", gRect.left + gRect.width / 2);
            line.setAttribute("y1", gRect.top + gRect.height / 2);
            line.setAttribute("x2", mRect.left + mRect.width / 2);
            line.setAttribute("y2", mRect.top + mRect.height / 2);

            line.setAttribute("stroke", "#7a1cff");
            line.setAttribute("stroke-width", "3");
            line.setAttribute("stroke-linecap", "round");

            this.voteSvg.appendChild(line);
        });
    },

    // --------------------------------------------------
    // ROUTING BUTTONS
    // --------------------------------------------------
    bindButtons() {
        const warlordBtn = document.getElementById("open-warlord-panel");
        if (warlordBtn) {
            warlordBtn.onclick = () => PanelManager.show("warlordPanel");
        }

        const backBtn = document.getElementById("open-factions-panel");
        if (backBtn) {
            backBtn.onclick = () => PanelManager.show("factionsPanel");
        }
    }
};

// ------------------------------------------------------
// REGISTER PANEL
// ------------------------------------------------------
PanelManager.registerPanel("marshalPanel", MarshalPanel);
