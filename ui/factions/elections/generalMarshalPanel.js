// E:\Shadowskings_1.0\ui\factions\elections\generalMarshalPanel.js

console.log("[GeneralMarshalPanel] Loaded");

const GeneralMarshalPanel = {

    initialized: false,
    container: null,
    listener: null,

    onShow() {
        if (!this.initialized) {
            this.init();
            this.initialized = true;
        }

        this.listener = () => this.render();
        HouseEngine.registerListener(this.listener);

        this.render();
    },

    onHide() {
        this.listener = null;
    },

    init() {
        this.container = document.getElementById("general-marshal-container");
    },

    render() {
        const houseId = GameEngine.player.houseId;
        const house = HouseEngine.getHouseById(houseId);

        if (!house) {
            this.container.innerHTML = `<p>No house data found.</p>`;
            return;
        }

        const generals = HouseEngine.getGenerals(houseId);
        const currentMarshal = HouseEngine.getMarshal(houseId);
        const result = HouseEngine.calculateMarshalWinner(houseId);

        this.container.innerHTML = `
            <div class="section-header">Marshal Election</div>

            <div class="election-section">
                <div class="election-subheader">Candidates</div>
                <div id="marshal-candidates"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Your Vote</div>
                <div id="your-vote"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Current Tally</div>
                <div id="marshal-tally"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Current Marshal</div>
                <div id="current-marshal"></div>
            </div>
        `;

        this.renderCandidates(generals, houseId);
        this.renderYourVote(houseId);
        this.renderTally(result);
        this.renderCurrentMarshal(currentMarshal);
    },

    renderCandidates(generals, houseId) {
        const box = document.getElementById("marshal-candidates");
        box.innerHTML = "";

        generals.forEach(generalId => {
            const btn = document.createElement("button");
            btn.className = "comm-btn";
            btn.textContent = generalId;

            btn.onclick = () => {
                HouseEngine.castMarshalVote(houseId, GameEngine.player.id, generalId);
            };

            box.appendChild(btn);
        });
    },

    renderYourVote(houseId) {
        const box = document.getElementById("your-vote");
        const votes = HouseEngine.getMarshalVotes(houseId);
        const vote = votes[GameEngine.player.id];

        box.textContent = vote ? `You voted for: ${vote}` : "You have not voted yet.";
    },

    renderTally(result) {
        const box = document.getElementById("marshal-tally");
        box.innerHTML = "";

        Object.keys(result.tally).forEach(candidateId => {
            const row = document.createElement("div");
            row.className = "house-faction";
            row.textContent = `${candidateId}: ${result.tally[candidateId]} votes`;
            box.appendChild(row);
        });

        const winner = document.createElement("div");
        winner.className = "section-header";
        winner.style.marginTop = "10px";

        if (result.winnerId) {
            winner.textContent = `Current Leader: ${result.winnerId} (${result.maxVotes}/${result.required})`;
        } else {
            winner.textContent = "No leading candidate yet.";
        }

        box.appendChild(winner);
    },

    renderCurrentMarshal(currentMarshal) {
        const box = document.getElementById("current-marshal");
        box.textContent = currentMarshal ? currentMarshal : "No Marshal elected";
    }
};

PanelManager.registerPanel("generalMarshalPanel", GeneralMarshalPanel);
window.GeneralMarshalPanel = GeneralMarshalPanel;
