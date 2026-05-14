// E:\Shadowskings_1.0\ui\factions\housesPanel.js

console.log("[housesPanel] Loaded");

(function () {

    const HousesPanel = {
        initialized: false,
        container: null,
        listContainer: null,
        detailsContainer: null,

        init() {
            if (this.initialized) return;
            this.initialized = true;

            this.container = document.getElementById("houses-panel");
            this.listContainer = document.getElementById("houses-list");
            this.detailsContainer = document.getElementById("house-details");

            // Load houses.json
            fetch("data/factions/houses.json")
                .then(r => r.json())
                .then(data => {
                    HouseEngine.loadHouses(data);
                    this.renderHouseList();
                });
        },

        renderHouseList() {
            const houses = HouseEngine.getHouses();
            this.listContainer.innerHTML = "";

            houses.forEach(h => {
                const row = document.createElement("div");
                row.className = "house-row";

                const icon = document.createElement("img");
                icon.className = "house-icon";
                icon.src = `assets/HouseSigil/${h.sigil}`;
                icon.alt = h.name;

                const name = document.createElement("div");
                name.className = "house-name";
                name.textContent = h.name;

                row.appendChild(icon);
                row.appendChild(name);

                row.addEventListener("click", () => this.renderHouseDetails(h.id));

                this.listContainer.appendChild(row);
            });
        },

        renderHouseDetails(houseId) {
            const house = HouseEngine.getHouseById(houseId);
            if (!house) return;

            const generals = HouseEngine.getGenerals(houseId);
            const marshal = HouseEngine.getMarshal(houseId);
            const votes = HouseEngine.calculateMarshalWinner(houseId);

            this.detailsContainer.innerHTML = `
                <h2>${house.name}</h2>
                <div class="marshal-section">
                    <h3>House Marshal</h3>
                    <div class="marshal-name">${marshal || "None elected"}</div>
                </div>

                <h3>Generals</h3>
                <div id="generals-list"></div>

                <h3>Election</h3>
                <div id="marshal-election"></div>

                <h3>Vote Summary</h3>
                <div id="marshal-summary"></div>
            `;

            this.renderGenerals(houseId, generals);
            this.renderElection(houseId, generals);
            this.renderSummary(houseId);
        },

        renderGenerals(houseId, generals) {
            const container = document.getElementById("generals-list");
            container.innerHTML = "";

            generals.forEach(g => {
                const row = document.createElement("div");
                row.className = "general-row";
                row.textContent = g;
                container.appendChild(row);
            });
        },

        renderElection(houseId, generals) {
            const container = document.getElementById("marshal-election");
            container.innerHTML = "";

            generals.forEach(candidate => {
                const row = document.createElement("div");
                row.className = "candidate-row";

                const name = document.createElement("div");
                name.className = "candidate-name";
                name.textContent = candidate;

                const votesDiv = document.createElement("div");
                votesDiv.className = "candidate-votes";

                generals.forEach(voter => {
                    const btn = document.createElement("button");
                    btn.className = "btn-small vote-btn";
                    btn.textContent = `Vote (${voter})`;
                    btn.addEventListener("click", () => {
                        HouseEngine.castMarshalVote(houseId, voter, candidate);
                        this.renderSummary(houseId);
                    });
                    votesDiv.appendChild(btn);
                });

                row.appendChild(name);
                row.appendChild(votesDiv);
                container.appendChild(row);
            });
        },

        renderSummary(houseId) {
            const container = document.getElementById("marshal-summary");
            const result = HouseEngine.calculateMarshalWinner(houseId);

            container.innerHTML = "";

            Object.entries(result.tally).forEach(([candidate, count]) => {
                const row = document.createElement("div");
                row.className = "summary-row";
                row.textContent = `${candidate}: ${count} vote(s)`;
                container.appendChild(row);
            });

            if (result.winnerId && result.maxVotes >= result.required) {
                const winner = document.createElement("div");
                winner.className = "summary-winner";
                winner.textContent = `Marshal Elected: ${result.winnerId}`;
                container.appendChild(winner);

                HouseEngine.setMarshal(houseId, result.winnerId);
            }
        }
    };

    if (window.PanelManager && PanelManager.panels) {
        PanelManager.panels["housesPanel"] = HousesPanel;
    }

})();
