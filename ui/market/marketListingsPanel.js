const MarketListingsPanel = (function () {

    let listings = [];

    function init() {
        console.log("MarketListingsPanel initialized");

        document.getElementById("close-market-listings-btn")
            .addEventListener("click", () => PanelManager.closePanel());

        document.getElementById("market-search-input")
            .addEventListener("input", renderListings);

        document.getElementById("market-filter-type")
            .addEventListener("change", renderListings);

        document.getElementById("market-filter-rarity")
            .addEventListener("change", renderListings);

        document.getElementById("market-sort")
            .addEventListener("change", renderListings);

        loadListings();
    }

    // ============================================================
    // LOAD GLOBAL LISTINGS
    // ============================================================
    function loadListings() {
        listings = GameEngine.state.market.listings || [];
        renderListings();
    }

    // ============================================================
    // RENDER LISTINGS (LEFT PANE)
    // ============================================================
    function renderListings() {
        const container = document.getElementById("market-listings-left");
        container.innerHTML = "";

        const search = document.getElementById("market-search-input").value.toLowerCase();
        const typeFilter = document.getElementById("market-filter-type").value;
        const rarityFilter = document.getElementById("market-filter-rarity").value;
        const sort = document.getElementById("market-sort").value;

        let filtered = listings.filter(l => {
            if (search && !l.name.toLowerCase().includes(search)) return false;
            if (typeFilter !== "all" && l.type !== typeFilter) return false;
            if (rarityFilter !== "all" && l.rarity !== rarityFilter) return false;
            return true;
        });

        // Sorting
        switch (sort) {
            case "price_low": filtered.sort((a, b) => a.price - b.price); break;
            case "price_high": filtered.sort((a, b) => b.price - a.price); break;
            case "rarity": filtered.sort((a, b) => rarityRank(b.rarity) - rarityRank(a.rarity)); break;
            case "newest":
            default:
                filtered.sort((a, b) => b.timestamp - a.timestamp);
        }

        if (filtered.length === 0) {
            container.innerHTML = "<div class='empty'>No listings found.</div>";
            return;
        }

        filtered.forEach(l => {
            const row = document.createElement("div");
            row.className = "market-listing-row";
            row.innerHTML = `
                <div class="listing-name">${l.name}</div>
                <div class="listing-amount">x${l.amount}</div>
                <div class="listing-price">${l.price}</div>
            `;
            row.addEventListener("click", () => showDetails(l));
            container.appendChild(row);
        });
    }

    // ============================================================
    // RARITY SORTING HELPER
    // ============================================================
    function rarityRank(r) {
        const order = {
            common: 1,
            uncommon: 2,
            rare: 3,
            epic: 4,
            legendary: 5
        };
        return order[r] || 0;
    }

    // ============================================================
    // SHOW DETAILS (RIGHT PANE)
    // ============================================================
    function showDetails(listing) {
        const panel = document.getElementById("market-listing-details");

        panel.innerHTML = `
            <div class="detail-name">${listing.name}</div>
            <div class="detail-type">Type: ${listing.type}</div>
            <div class="detail-rarity">Rarity: ${listing.rarity}</div>
            <div class="detail-amount">Amount: ${listing.amount}</div>
            <div class="detail-price">Price: ${listing.price}</div>
            <div class="detail-seller">Seller: ${listing.seller}</div>

            <button id="market-buy-btn" class="market-btn buy">Buy</button>
        `;

        document.getElementById("market-buy-btn")
            .addEventListener("click", () => buyListing(listing));
    }

    // ============================================================
    // BUY LISTING (SAVES)
    // ============================================================
    function buyListing(listing) {
        const player = GameEngine.state.player;

        if (player.gold < listing.price) {
            alert("Not enough gold.");
            return;
        }

        player.gold -= listing.price;

        // Add item to player inventory
        if (listing.type === "troop") {
            player.troops.push({ name: listing.name, amount: listing.amount });
        } else if (listing.type === "resource") {
            player.resources.push({ name: listing.name, amount: listing.amount });
        }

        // Remove listing
        GameEngine.state.market.listings =
            GameEngine.state.market.listings.filter(l => l.id !== listing.id);

        // Persist updated listings
        GameEngine.saveMarket();

        alert("Purchase successful!");
        loadListings();
        document.getElementById("market-listing-details").innerHTML = "Select a listing to view details.";
    }

    return {
        init
    };

})();

// ============================================================
// PANELMANAGER HOOK FOR DYNAMIC PANEL LOADING
// ============================================================
window.onPanelLoaded = function (panelId) {
    if (panelId === "marketListingsPanel") {
        MarketListingsPanel.init();
    }
};
