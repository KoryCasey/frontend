// ============================================================
// MARKET PANEL — CLEAN VERSION (MATCHES PanelManager API)
// + Close Button Support
// ============================================================

window.marketPanel = (function () {

    let currentTab = "troops";

    function close() {
        PanelManager.close("market-panel");
    }

    function init() {
        console.log("MarketPanel initialized");

        // Tab buttons
        document.getElementById("market-tab-troops").addEventListener("click", () => switchTab("troops"));
        document.getElementById("market-tab-resources").addEventListener("click", () => switchTab("resources"));
        document.getElementById("market-tab-special").addEventListener("click", () => switchTab("special"));
        document.getElementById("market-tab-mylistings").addEventListener("click", () => switchTab("mylistings"));
        document.getElementById("market-tab-create").addEventListener("click", () => switchTab("create"));
        document.getElementById("market-tab-browse").addEventListener("click", openBrowsePanel);

        renderTab();
    }

    // ============================================================
    // TAB SWITCHING
    // ============================================================
    function switchTab(tab) {
        currentTab = tab;

        document.querySelectorAll(".market-buttons button")
            .forEach(btn => btn.classList.remove("active"));

        document.getElementById(`market-tab-${tab}`).classList.add("active");

        renderTab();
    }

    // ============================================================
    // RENDER TABS
    // ============================================================
    function renderTab() {
        const container = document.getElementById("market-content");
        container.innerHTML = "";

        switch (currentTab) {
            case "troops":      renderTroops(container);       break;
            case "resources":   renderResources(container);    break;
            case "special":     renderSpecial(container);      break;
            case "mylistings":  renderMyListings(container);   break;
            case "create":      renderCreateListing(container);break;
        }
    }

    // ============================================================
    // TAB CONTENT
    // ============================================================

    function renderTroops(container) {
        container.innerHTML = `
            <h3>Your Troops</h3>
            <div class="market-layout">
                <div id="market-troops-list"></div>
                <div class="market-sidebar">
                    <h3>Details</h3>
                    <div id="market-troops-details">Select a troop to view details.</div>
                </div>
            </div>
        `;

        loadPlayerTroops();
    }

    function renderResources(container) {
        container.innerHTML = `
            <h3>Your Resources</h3>
            <div class="market-layout">
                <div id="market-resources-list"></div>
                <div class="market-sidebar">
                    <h3>Details</h3>
                    <div id="market-resources-details">Select a resource to view details.</div>
                </div>
            </div>
        `;

        loadPlayerResources();
    }

    function renderSpecial(container) {
        container.innerHTML = `
            <h3>Special Units</h3>
            <p>Special units are produced through research bonuses.</p>
            <div id="market-special-list"></div>
        `;
    }

    function renderMyListings(container) {
        container.innerHTML = `
            <h3>My Listings</h3>
            <div id="market-mylistings-list"></div>
        `;

        loadMyListings();
    }

    function renderCreateListing(container) {
        container.innerHTML = `
            <h3>Create Listing</h3>
            <div id="market-create-form">
                <label>Item Type</label>
                <select id="market-create-type">
                    <option value="troop">Troop</option>
                    <option value="resource">Resource</option>
                    <option value="special">Special Unit</option>
                </select>

                <label>Item Name</label>
                <input type="text" id="market-create-name" />

                <label>Amount</label>
                <input type="number" id="market-create-amount" />

                <label>Price</label>
                <input type="number" id="market-create-price" />

                <button id="market-create-submit" class="market-btn sell">Create Listing</button>
            </div>
        `;

        document.getElementById("market-create-submit")
            .addEventListener("click", createListing);
    }

    // ============================================================
    // DATA LOADING
    // ============================================================

    function loadPlayerTroops() {
        const list = document.getElementById("market-troops-list");
        const troops = GameEngine.state.player.troops || [];

        if (troops.length === 0) {
            list.innerHTML = "<div class='empty'>You have no troops.</div>";
            return;
        }

        troops.forEach(t => {
            const row = document.createElement("div");
            row.className = "market-row";
            row.innerHTML = `
                <div class="market-item-name">${t.name}</div>
                <div class="market-item-desc">Amount: ${t.amount}</div>
            `;
            list.appendChild(row);
        });
    }

    function loadPlayerResources() {
        const list = document.getElementById("market-resources-list");
        const resources = GameEngine.state.player.resources || [];

        if (resources.length === 0) {
            list.innerHTML = "<div class='empty'>You have no resources.</div>";
            return;
        }

        resources.forEach(r => {
            const row = document.createElement("div");
            row.className = "market-row";
            row.innerHTML = `
                <div class="market-item-name">${r.name}</div>
                <div class="market-item-desc">Amount: ${r.amount}</div>
            `;
            list.appendChild(row);
        });
    }

    function loadMyListings() {
        const list = document.getElementById("market-mylistings-list");
        const listings = GameEngine.state.market.listings.filter(
            l => l.seller === GameEngine.state.player.id
        );

        if (listings.length === 0) {
            list.innerHTML = "<div class='empty'>You have no listings.</div>";
            return;
        }

        listings.forEach(l => {
            const row = document.createElement("div");
            row.className = "market-row";
            row.innerHTML = `
                <div class="market-item-name">${l.name}</div>
                <div class="market-item-desc">Amount: ${l.amount} — Price: ${l.price}</div>
            `;
            list.appendChild(row);
        });
    }

    // ============================================================
    // CREATE LISTING (SAVES)
    // ============================================================
    function createListing() {
        const type = document.getElementById("market-create-type").value;
        const name = document.getElementById("market-create-name").value.trim();
        const amount = parseInt(document.getElementById("market-create-amount").value);
        const price = parseInt(document.getElementById("market-create-price").value);

        if (!name || !amount || !price) {
            alert("Fill all fields.");
            return;
        }

        const listing = {
            id: Date.now(),
            type,
            name,
            amount,
            price,
            seller: GameEngine.state.player.id,
            timestamp: Date.now()
        };

        GameEngine.state.market.listings.push(listing);
        GameEngine.saveMarket();

        alert("Listing created!");
        switchTab("mylistings");
    }

    // ============================================================
    // OPEN GLOBAL LISTINGS PANEL
    // ============================================================
    function openBrowsePanel() {
        PanelManager.show("marketListingsPanel");
    }

    return {
        init,
        close
    };

})();
