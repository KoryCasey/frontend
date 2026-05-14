/* ======================================================================
   SHADOWSKINGS — INVENTORY PANEL (FINAL CLEAN WORKING VERSION)
   ====================================================================== */

window.inventoryPanel = {

    currentHeroId: null,
    currentFilter: "all",

    init(options = {}) {
        this.currentHeroId = options.heroId || null;

        this.cacheElements();
        this.bindEvents();
        this.renderFilters();
        this.renderInventory();
    },

    // --------------------------------------------------------------
    // CACHE DOM ELEMENTS
    // --------------------------------------------------------------
    cacheElements() {
        this.root = document.querySelector("#inventory-panel") ||
                    document.querySelector("#inventoryPanel");

        if (!this.root) return;

        this.grid = this.root.querySelector(".inventory-grid");
        this.filterButtons = this.root.querySelectorAll(".filter-btn");
        this.closeBtn = this.root.querySelector(".inventory-close-btn");

        this.modal = this.root.querySelector(".inventory-modal");
        this.modalTitle = this.root.querySelector(".inventory-modal-title");
        this.modalBody = this.root.querySelector(".inventory-modal-body");
        this.modalCancel = this.root.querySelector(".inventory-cancel-btn");
    },

    // --------------------------------------------------------------
    // BIND EVENTS
    // --------------------------------------------------------------
    bindEvents() {
        if (this.closeBtn) {
            this.closeBtn.onclick = () => PanelManager.close("inventoryPanel");
        }

        if (this.modalCancel) {
            this.modalCancel.onclick = () => this.hideModal();
        }

        this.filterButtons.forEach(btn => {
            btn.onclick = () => {
                this.currentFilter = btn.dataset.filter;
                this.renderFilters();
                this.renderInventory();
            };
        });
    },

    // --------------------------------------------------------------
    // FILTER BUTTON STATE
    // --------------------------------------------------------------
    renderFilters() {
        this.filterButtons.forEach(btn => {
            btn.classList.toggle("active", btn.dataset.filter === this.currentFilter);
        });
    },

    // --------------------------------------------------------------
    // RENDER INVENTORY GRID
    // --------------------------------------------------------------
    renderInventory() {
        if (!this.grid) return;

        const player = GameEngine.state.player;
        if (!player) {
            this.grid.innerHTML = "";
            return;
        }

        const inventory = player.inventory || [];
        const gearData = HeroesDashboardEngine.gearData || {};

        this.grid.innerHTML = "";

        inventory.forEach(itemId => {
            const item = gearData[itemId];
            if (!item) return;

            if (this.currentFilter !== "all" &&
                item.slot !== this.currentFilter &&
                item.type !== this.currentFilter) {
                return;
            }

            const slot = document.createElement("div");
            slot.className = "inventory-slot";
            slot.style.backgroundImage = `url('assets/${item.icon}')`;
            slot.dataset.itemId = itemId;

            slot.onclick = () => this.openEquipModal(item);

            this.grid.appendChild(slot);
        });
    },

    // --------------------------------------------------------------
    // OPEN EQUIP MODAL
    // --------------------------------------------------------------
    openEquipModal(item) {
        if (!this.modal) return;

        this.modalTitle.textContent = `Equip ${item.name || item.id}`;
        this.modalBody.innerHTML = "";

        const heroes = HeroesDashboardEngine.getHeroList();

        heroes.forEach(hero => {
            const btn = document.createElement("button");
            btn.className = "equip-hero-btn";
            btn.textContent = hero.name;

            btn.onclick = () => {
                this.equipItemToHero(hero.id, item.id);
                this.hideModal();
            };

            this.modalBody.appendChild(btn);
        });

        this.modal.style.display = "flex";
    },

    // --------------------------------------------------------------
    // CLOSE MODAL
    // --------------------------------------------------------------
    hideModal() {
        if (this.modal) {
            this.modal.style.display = "none";
        }
    },

    // --------------------------------------------------------------
    // EQUIP ITEM TO HERO
    // --------------------------------------------------------------
    equipItemToHero(heroId, itemId) {
        const hero = HeroesDashboardEngine.getHero(heroId);
        if (!hero) return;

        const item = HeroesDashboardEngine.gearData[itemId];
        if (!item) return;

        // Equip item
        hero.gear[item.slot] = itemId;

        // Remove from inventory
        const inv = GameEngine.state.player.inventory;
        const index = inv.indexOf(itemId);
        if (index !== -1) inv.splice(index, 1);

        // Refresh inventory UI
        this.renderInventory();

        // Refresh hero panel if open
        if (PanelManager.currentPanel === "heroesPanel" &&
            window.heroesPanel &&
            typeof window.heroesPanel.renderHero === "function") {
            window.heroesPanel.renderHero(heroId);
        }

        // Save changes
        if (SaveSystem && typeof SaveSystem.savePlayer === "function") {
            SaveSystem.savePlayer();
        }
    }
};

PanelManager.registerPanel("inventoryPanel", window.inventoryPanel);
/* ======================================================================
   SHADOWSKINGS — INVENTORY PANEL (FINAL CLEAN WORKING VERSION)
   ====================================================================== */

window.inventoryPanel = {

    currentHeroId: null,
    currentFilter: "all",

    init(options = {}) {
        this.currentHeroId = options.heroId || null;

        this.cacheElements();
        this.bindEvents();
        this.renderFilters();
        this.renderInventory();
    },

    // --------------------------------------------------------------
    // CACHE DOM ELEMENTS
    // --------------------------------------------------------------
    cacheElements() {
        this.root = document.querySelector("#inventory-panel") ||
                    document.querySelector("#inventoryPanel");

        if (!this.root) return;

        this.grid = this.root.querySelector(".inventory-grid");
        this.filterButtons = this.root.querySelectorAll(".filter-btn");
        this.closeBtn = this.root.querySelector(".inventory-close-btn");

        this.modal = this.root.querySelector(".inventory-modal");
        this.modalTitle = this.root.querySelector(".inventory-modal-title");
        this.modalBody = this.root.querySelector(".inventory-modal-body");
        this.modalCancel = this.root.querySelector(".inventory-cancel-btn");
    },

    // --------------------------------------------------------------
    // BIND EVENTS
    // --------------------------------------------------------------
    bindEvents() {
        if (this.closeBtn) {
            this.closeBtn.onclick = () => PanelManager.close("inventoryPanel");
        }

        if (this.modalCancel) {
            this.modalCancel.onclick = () => this.hideModal();
        }

        this.filterButtons.forEach(btn => {
            btn.onclick = () => {
                this.currentFilter = btn.dataset.filter;
                this.renderFilters();
                this.renderInventory();
            };
        });
    },

    // --------------------------------------------------------------
    // FILTER BUTTON STATE
    // --------------------------------------------------------------
    renderFilters() {
        this.filterButtons.forEach(btn => {
            btn.classList.toggle("active", btn.dataset.filter === this.currentFilter);
        });
    },

    // --------------------------------------------------------------
    // RENDER INVENTORY GRID
    // --------------------------------------------------------------
    renderInventory() {
        if (!this.grid) return;

        const player = GameEngine.state.player;
        if (!player) {
            this.grid.innerHTML = "";
            return;
        }

        const inventory = player.inventory || [];
        const gearData = HeroesDashboardEngine.gearData || {};

        this.grid.innerHTML = "";

        inventory.forEach(itemId => {
            const item = gearData[itemId];
            if (!item) return;

            if (this.currentFilter !== "all" &&
                item.slot !== this.currentFilter &&
                item.type !== this.currentFilter) {
                return;
            }

            const slot = document.createElement("div");
            slot.className = "inventory-slot";
            slot.style.backgroundImage = `url('assets/${item.icon}')`;
            slot.dataset.itemId = itemId;

            slot.onclick = () => this.openEquipModal(item);

            this.grid.appendChild(slot);
        });
    },

    // --------------------------------------------------------------
    // OPEN EQUIP MODAL
    // --------------------------------------------------------------
    openEquipModal(item) {
        if (!this.modal) return;

        this.modalTitle.textContent = `Equip ${item.name || item.id}`;
        this.modalBody.innerHTML = "";

        const heroes = HeroesDashboardEngine.getHeroList();

        heroes.forEach(hero => {
            const btn = document.createElement("button");
            btn.className = "equip-hero-btn";
            btn.textContent = hero.name;

            btn.onclick = () => {
                this.equipItemToHero(hero.id, item.id);
                this.hideModal();
            };

            this.modalBody.appendChild(btn);
        });

        this.modal.style.display = "flex";
    },

    // --------------------------------------------------------------
    // CLOSE MODAL
    // --------------------------------------------------------------
    hideModal() {
        if (this.modal) {
            this.modal.style.display = "none";
        }
    },

    // --------------------------------------------------------------
    // EQUIP ITEM TO HERO
    // --------------------------------------------------------------
    equipItemToHero(heroId, itemId) {
        const hero = HeroesDashboardEngine.getHero(heroId);
        if (!hero) return;

        const item = HeroesDashboardEngine.gearData[itemId];
        if (!item) return;

        // Equip item
        hero.gear[item.slot] = itemId;

        // Remove from inventory
        const inv = GameEngine.state.player.inventory;
        const index = inv.indexOf(itemId);
        if (index !== -1) inv.splice(index, 1);

        // Refresh inventory UI
        this.renderInventory();

        // Refresh hero panel if open
        if (PanelManager.currentPanel === "heroesPanel" &&
            window.heroesPanel &&
            typeof window.heroesPanel.renderHero === "function") {
            window.heroesPanel.renderHero(heroId);
        }

        // Save changes
        if (SaveSystem && typeof SaveSystem.savePlayer === "function") {
            SaveSystem.savePlayer();
        }
    }
};

PanelManager.registerPanel("inventoryPanel", window.inventoryPanel);
