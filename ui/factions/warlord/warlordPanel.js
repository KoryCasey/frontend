// E:\Shadowskings_1.0\ui\factions\warlord\warlordPanel.js

console.log("[warlordPanel] Loaded");

(function () {

    const WarlordPanel = {
        initialized: false,
        container: null,
        marshalList: null,
        electionContainer: null,
        summaryContainer: null,

        init() {
            if (this.initialized) return;
            this.initialized = true;

            this.container = document.getElementById("warlord-panel");
            this.marshalList = document.getElementById("warlord-marshal-list");
            this.electionContainer = document.getElementById("warlord-election");
            this.summaryContainer = document.getElementById("warlord-summary");

            // Load marshals from houses.json
            fetch("data/factions/houses.json")
                .then(r => r.json())
                .then(data => {
                    const marshals = data
                        .map(h => h.marshal)
                        .filter(m => m && m !== "");

                    WarlordEngine.loadMarshals(marshals);
                    this.renderMarshalList();
                    this.renderElection();
                    this.renderSummary();
                });
        },

        renderMarshalList() {
            const marshals = WarlordEngine.getMarshals();
            this.marshalList.innerHTML = "";

            marshals.forEach(m => {
                const row = document.createElement("div");
                row.className = "marshal-row";
                row.textContent = m;
                this.marshalList.appendChild(row);
            });
        },

        renderElection() {
            const marshals = WarlordEngine.getMarshals();
            this.electionContainer.innerHTML = "";

            marshals.forEach(candidate => {
                const row = document.createElement("div");
                row.className = "candidate-row";

                const name = document.createElement("div");
                name.className = "candidate-name";
                name.textContent = candidate;

                const votesDiv = document.createElement("div");
                votesDiv.className = "candidate-votes";

                marshals.forEach(voter => {
                    const btn = document.createElement("button");
                    btn.className = "btn-small vote-btn";
                    btn.textContent = `Vote (${voter})`;
                    btn.addEventListener("click", () => {
                        WarlordEngine.castVote(voter, candidate);
                        this.renderSummary();
                    });
                    votesDiv.appendChild(btn);
                });

                row.appendChild(name);
                row.appendChild(votesDiv);
                this.electionContainer.appendChild(row);
            });
        },

        renderSummary() {
            const result = WarlordEngine.calculateWinner();
            this.summaryContainer.innerHTML = "";

            Object.entries(result.tally).forEach(([candidate, count]) => {
                const row = document.createElement("div");
                row.className = "summary-row";
                row.textContent = `${candidate}: ${count} vote(s)`;
                this.summaryContainer.appendChild(row);
            });

            if (result.winnerId && result.maxVotes >= result.required) {
                const winner = document.createElement("div");
                winner.className = "summary-winner";
                winner.textContent = `Warlord Elected: ${result.winnerId}`;
                this.summaryContainer.appendChild(winner);

                WarlordEngine.setWarlord(result.winnerId);
            }
        }
    };

    if (window.PanelManager && PanelManager.panels) {
        PanelManager.panels["warlordPanel"] = WarlordPanel;
    }

})();
