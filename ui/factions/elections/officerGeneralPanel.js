// E:\Shadowskings_1.0\ui\factions\elections\officerGeneralPanel.js

console.log("[OfficerGeneralPanel] Loaded");

const OfficerGeneralPanel = {

    initialized: false,
    container: null,
    listener: null,

    onShow() {
        if (!this.initialized) {
            this.init();
            this.initialized = true;
        }

        // Register live update listener
        this.listener = () => this.render();
        ElectionEngine.registerListener(this.listener);

        this.render();
    },

    onHide() {
        this.listener = null;
    },

    init() {
        this.container = document.getElementById("officer-general-container");
        ElectionEngine.initGeneralElection(GameEngine.player.factionId);
    },

    render() {
        const house = HouseEngine.getHouseById(GameEngine.player.houseId);
        if (!house) {
            this.container.innerHTML = `<p>No house data found.</p>`;
            return;
        }

        const generals = HouseEngine.getGenerals(house.id);
        const votes = ElectionEngine.getGeneralVotes();
        const result = ElectionEngine.calculateGeneralWinner();

        this.container.innerHTML = `
            <div class="section-header">General Election</div>

            <div class="election-section">
                <div class="election-subheader">Candidates</div>
                <div id="general-candidates"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Your Vote</div>
                <div id="your-vote"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Current Tally</div>
                <div id="general-tally"></div>
            </div>
        `;

        this.renderCandidates(generals);
        this.renderYourVote(votes);
        this.renderTally(result);
    },

    renderCandidates(generals) {
        const box = document.getElementById("general-candidates");
        box.innerHTML = "";

        generals.forEach(generalId => {
            const btn = document.createElement("button");
            btn.className = "comm-btn";
            btn.textContent = generalId;

            btn.onclick = () => {
                ElectionEngine.castGeneralVote(GameEngine.player.id, generalId);
            };

            box.appendChild(btn);
        });
    },

    renderYourVote(votes) {
        const box = document.getElementById("your-vote");
        const vote = votes[GameEngine.player.id];
        box.textContent = vote ? `You voted for: ${vote}` : "You have not voted yet.";
    },

    renderTally(result) {
        const box = document.getElementById("general-tally");
        box.innerHTML = "";

        Object.keys(result.tally).forEach(candidateId => {
            const row = document.createElement("div");
            row.className = "house-faction";
            row.textContent = `${candidateId}: ${result.tally[candidateId]} votes`;
            box.appendChild(row);
        });

        if (result.winnerId) {
            const winner = document.createElement("div");
            winner.className = "section-header";
            winner.style.marginTop = "10px";
            winner.textContent = `Current Leader: ${result.winnerId}`;
            box.appendChild(winner);
        }
    }
};

PanelManager.registerPanel("officerGeneralPanel", OfficerGeneralPanel);
window.OfficerGeneralPanel = OfficerGeneralPanel;
