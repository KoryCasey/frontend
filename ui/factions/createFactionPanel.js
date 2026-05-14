// E:\Shadowskings_1.0\ui\factions\createFactionPanel.js

console.log("[CreateFactionPanel] Loaded");

const CreateFactionPanel = {

    _initCalled: false,

    // ============================================================
    // INIT
    // ============================================================
    init() {
        console.log("[CreateFactionPanel] init()");

        // Grab UI elements
        this.nameInput   = document.getElementById("cf-name");
        this.mottoInput  = document.getElementById("cf-motto");
        this.descInput   = document.getElementById("cf-desc");
        this.createBtn   = document.getElementById("cf-create-btn");

        this.houseSelect = document.getElementById("create-faction-house-select");
        this.joinBtn     = document.getElementById("create-faction-join-house-btn");

        // Validate DOM
        if (!this.nameInput || !this.mottoInput || !this.descInput ||
            !this.createBtn || !this.houseSelect || !this.joinBtn) {

            console.error("[CreateFactionPanel] Missing UI elements.");
            return;
        }

        this._initCalled = true;

        this.populateHouses();
        this.bindEvents();
    },

    // ============================================================
    // POPULATE HOUSE DROPDOWN
    // ============================================================
    populateHouses() {
        console.log("[CreateFactionPanel] populateHouses()");

        const houses = HouseEngine.getHouses();
        console.log("[CreateFactionPanel] Houses available:", houses.length);

        // Clear existing options except "Independent"
        this.houseSelect.innerHTML = `
            <option value="independent">Independent (No House)</option>
        `;

        houses.forEach(house => {
            const opt = document.createElement("option");
            opt.value = house.id;
            opt.textContent = house.name;
            this.houseSelect.appendChild(opt);
        });
    },

    // ============================================================
    // EVENT BINDING
    // ============================================================
    bindEvents() {
        console.log("[CreateFactionPanel] bindEvents()");

        // --------------------------------------------------------
        // CREATE FACTION
        // --------------------------------------------------------
        this.createBtn.addEventListener("click", async () => {
            const name  = this.nameInput.value.trim();
            const motto = this.mottoInput.value.trim();
            const desc  = this.descInput.value.trim();

            if (!name) {
                this.showMessage("cf-message", "Faction name is required.", true);
                return;
            }

            // Local engine creates faction ID
            const factionId = FactionEngine.createFaction(name, motto, desc);

            if (!factionId) {
                this.showMessage("cf-message", "Failed to create faction.", true);
                return;
            }

            // ----------------------------------------------------
            // ⭐ BACKEND SAVE — JOIN FACTION
            // ----------------------------------------------------
            try {
                const res = await fetch("/api/characters/joinFaction", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": localStorage.getItem("token")
                    },
                    body: JSON.stringify({
                        characterId: GameEngine.state.player._id,
                        factionId
                    })
                });

                const data = await res.json();

                if (!data.success) {
                    console.error("Backend joinFaction failed:", data);
                    this.showMessage("cf-message", "Faction created locally but failed to save to server.", true);
                } else {
                    this.showMessage("cf-message", "Faction created successfully!", false);
                }

            } catch (err) {
                console.error("joinFaction backend error:", err);
                this.showMessage("cf-message", "Faction created locally but backend save failed.", true);
            }

            // Update local player state
            GameEngine.state.player.factionId = factionId;
            GameEngine.notifyPlayerUpdated();
            SaveSystem.savePlayer();
        });

        // --------------------------------------------------------
        // JOIN HOUSE
        // --------------------------------------------------------
        this.joinBtn.addEventListener("click", async () => {
            const selected = this.houseSelect.value;

            if (!selected || selected === "independent") {
                this.showMessage("cf-join-message", "You remain independent.", false);
                return;
            }

            // Local engine join
            const success = HouseEngine.joinHouse(selected);

            if (!success) {
                this.showMessage("cf-join-message", "Failed to join house.", true);
                return;
            }

            // ----------------------------------------------------
            // ⭐ BACKEND SAVE — JOIN HOUSE
            // ----------------------------------------------------
            try {
                const res = await fetch("/api/characters/joinHouse", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": localStorage.getItem("token")
                    },
                    body: JSON.stringify({
                        characterId: GameEngine.state.player._id,
                        houseId: selected
                    })
                });

                const data = await res.json();

                if (!data.success) {
                    console.error("Backend joinHouse failed:", data);
                    this.showMessage("cf-join-message", "Joined house locally but failed to save to server.", true);
                } else {
                    this.showMessage("cf-join-message", "Joined house successfully!", false);
                }

            } catch (err) {
                console.error("joinHouse backend error:", err);
                this.showMessage("cf-join-message", "Joined house locally but backend save failed.", true);
            }

            // Update local player state
            GameEngine.state.player.houseId = selected;
            GameEngine.notifyPlayerUpdated();
            SaveSystem.savePlayer();
        });
    },

    // ============================================================
    // MESSAGE UTILITY
    // ============================================================
    showMessage(id, text, isError) {
        const el = document.getElementById(id);
        if (!el) return;

        el.textContent = text;
        el.style.color = isError ? "red" : "lime";
    }
};

window.CreateFactionPanel = CreateFactionPanel;
