console.log(">>> raceSelectionPanel.js loaded");

window.raceSelectionPanel = {
    init() {
        console.log("RaceSelectionPanel initialized");

        const list = document.getElementById("race-list");
        if (!list) {
            console.error("RaceSelectionPanel: race-list element not found");
            return;
        }

        const races = Object.values(GameEngine.state.data.races);
        if (!races || races.length === 0) {
            console.error("RaceSelectionPanel: No race data found");
            return;
        }

        list.innerHTML = "";

        races.forEach(race => {
            const card = document.createElement("div");
            card.className = "race-card";

            const portraitPath = `assets/portraits/races/${race.portrait}`;
            const identity = race.identity || "";
            const abilities = Array.isArray(race.specialAbilities) ? race.specialAbilities : [];
            const traits = Array.isArray(race.passiveTraits) ? race.passiveTraits : [];

            card.innerHTML = `
                <div class="race-portrait-frame">
                    <img class="race-portrait" src="${portraitPath}" alt="${race.name}" />
                </div>

                <div class="race-card-details">

                    <div class="race-card-identity">
                        <strong>${race.name}</strong><br>
                        ${identity}
                    </div>

                    <div class="race-card-abilities">
                        <strong>Abilities</strong>
                        <ul>
                            ${abilities.map(a => `<li>${a}</li>`).join("")}
                        </ul>
                    </div>

                    <div class="race-card-traits">
                        <strong>Traits</strong>
                        <ul>
                            ${traits.map(t => `<li>${t}</li>`).join("")}
                        </ul>
                    </div>

                </div>
            `;

            // ============================================================
            // CLICK HANDLER
            // ============================================================
            card.addEventListener("click", async () => {

                // ============================================================
                // SANDBOX MODE (LOCALHOST) — NO SERVER CALLS
                // ============================================================
                if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
                    console.warn("DEV MODE: Creating local player (no backend)");

                    if (!GameEngine.state.player) {
                        GameEngine.state.player = {};
                    }

                    GameEngine.state.player.race = race.id;
                    GameEngine.state.player.createdAt = Date.now();

                    // Starting resources
                    GameEngine.state.player.resources = {
                        gold: 500,
                        wood: 250,
                        stone: 250,
                        food: 300
                    };

                    // Default spawn
                    GameEngine.state.player.coords = { x: 0, y: 0 };

                    // Always give the 3 heroes
                    GameEngine.state.player.heroes = ["ardyn", "kael", "uncrowned"];

                    console.log("Local player created:", GameEngine.state.player);

                    PanelManager.show("thronePanel");
                    return;
                }

                // ============================================================
                // PRODUCTION MODE — REAL BACKEND
                // ============================================================
                const selectedRace = {
                    id: race.id,
                    portrait: race.portrait,
                    name: race.name,
                    description: race.description
                };

                console.log("Race selected:", selectedRace);

                const token = localStorage.getItem("sk_token");
                if (!token) {
                    console.error("No token found — user not logged in.");
                    PanelManager.show("login-panel");
                    return;
                }

                try {
                    const res = await fetch("https://api.shadowskings.com/api/player/create", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            race: selectedRace.id,
                            hero: selectedRace.portrait
                        })
                    });

                    const data = await res.json();

                    if (!res.ok) {
                        console.error("Player creation failed:", data);
                        alert(data.message || "Failed to create character.");
                        return;
                    }

                    console.log("Player created:", data);

                    if (GameEngine.loadPlayerFromServer) {
                        GameEngine.loadPlayerFromServer(data);
                    } else {
                        console.warn("GameEngine.loadPlayerFromServer missing — will add in next step.");
                    }

                } catch (err) {
                    console.error("Error creating player:", err);
                    alert("Server unreachable.");
                }
            });

            list.appendChild(card);
        });
    }
};
