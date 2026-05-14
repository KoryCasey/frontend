// E:\Shadowskings_1.0\ui\factions\elections\marshalWarlordPanel.js

console.log("[MarshalWarlordPanel] Loaded");

const MarshalWarlordPanel = {

    initialized: false,
    container: null,
    listener: null,

    onShow() {
        if (!this.initialized) {
            this.init();
            this.initialized = true;
        }

        this.listener = () => this.render();
        WarlordEngine.registerListener(this.listener);

        this.render();
    },

    onHide() {
        this.listener = null;
    },

    init() {
        this.container = document.getElementById("marshal-warlord-container");
    },

    render() {
        const marshals = WarlordEngine.getMarshals();
        const votes = WarlordEngine.getVotes();
        const result = WarlordEngine.calculateWinner();
        const currentWarlord = WarlordEngine.getWarlord();

        this.container.innerHTML = `
            <div class="section-header">Warlord Election</div>

            <div class="election-section">
                <div class="election-subheader">Candidates</div>
                <div id="warlord-candidates"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Your Vote</div>
                <div id="your-vote"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Current Tally</div>
                <div id="warlord-tally"></div>
            </div>

            <div class="election-section" style="margin-top:20px;">
                <div class="election-subheader">Current Warlord</div>
                <div id="current-warlord"></div>
            </div>
        `;

        this.renderCandidates(marshals);
        this.renderYourVote(votes);
        this.renderTally(result);
        this.renderCurrentWarlord(currentWarlord);
    },

    renderCandidates(marshals) {
        const box = document.getElementById("warlord-candidates");
        box.innerHTML = "";

        marshals.forEach(marshalId => {
            const btn = document.createElement("button");
            btn.className = "comm-btn";
            btn.textContent = marshalId;

            btn.onclick = () => {
                WarlordEngine.castVote(GameEngine.player.id, marshalId);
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
        const box = document.getElementById("warlord-tally");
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

    renderCurrentWarlord(currentWarlord) {
        const box = document.getElementById("current-warlord");
        box.textContent = currentWarlord ? currentWarlord : "No Warlord elected";
    }
};

PanelManager.registerPanel("marshalWarlordPanel", MarshalWarlordPanel);
window.MarshalWarlordPanel = MarshalWarlordPanel;
