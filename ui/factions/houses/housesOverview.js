// E:\Shadowskings_1.0\ui\factions\houses\housesOverview.js

console.log("[HousesOverview] Loaded");

(function () {

    const state = {
        houses: []
    };

    let listContainer = null;

    function init() {
        listContainer = document.getElementById("houses-overview-list");

        if (!listContainer) {
            console.warn("[HousesOverview] No #houses-overview-list container found.");
            return;
        }

        loadHouses();
    }

    function loadHouses() {
        fetch("data/factions/houses.json")
            .then(r => r.json())
            .then(data => {

                // ⭐ FIX: Support your actual JSON format
                if (Array.isArray(data)) {
                    state.houses = data;
                } else if (Array.isArray(data.houses)) {
                    state.houses = data.houses;
                } else {
                    console.error("[HousesOverview] Invalid houses.json format", data);
                    return;
                }

                render();
            })
            .catch(err => {
                console.error("[HousesOverview] Failed to load houses.json", err);
            });
    }

    function render() {
        if (!listContainer) return;

        listContainer.innerHTML = "";

        state.houses.forEach(house => {
            const row = document.createElement("div");
            row.className = "house-overview-row";

            const icon = document.createElement("img");
            icon.className = "house-overview-icon";

            // ⭐ Use sigil path exactly as stored in JSON
            icon.src = house.sigil;
            icon.alt = house.name;

            const name = document.createElement("div");
            name.className = "house-overview-name";
            name.textContent = house.name;

            row.appendChild(icon);
            row.appendChild(name);

            listContainer.appendChild(row);
        });
    }

    // ⭐ EXPLICIT GLOBAL ATTACH
    window.HousesOverview = { init };

})();
