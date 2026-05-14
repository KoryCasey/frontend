// ============================================================
// SHADOWSKINGS — TELEPORT PANEL (UPDATED FOR LAND NODE WORLD)
// ============================================================
//
// This panel initializes ONLY when PanelManager loads it.
// It now integrates with:
//   - PlayerPlacementEngine
//   - MapOverlay landNodes
//   - House territory system
//   - Real tile occupancy
//
// ============================================================

const TeleportPanel = {

    // Called automatically by PanelManager when the panel is opened
    onOpen(payload) {
        this.init();
    },

    init() {
        this.cacheElements();
        this.bindEvents();
    },

    cacheElements() {
        this.tileInput       = document.getElementById("teleport-tile-input");
        this.checkTileButton = document.getElementById("check-tile-button");
        this.tileResult      = document.getElementById("tile-check-result");

        this.teleportButton  = document.getElementById("teleport-button");

        this.shield1h        = document.getElementById("shield-1h-button");
        this.shield4h        = document.getElementById("shield-4h-button");
        this.shield12h       = document.getElementById("shield-12h-button");
        this.shield24h       = document.getElementById("shield-24h-button");
    },

    bindEvents() {
        this.checkTileButton.addEventListener("click", () => this.checkTile());
        this.teleportButton.addEventListener("click", () => this.handleTeleport());

        this.shield1h.addEventListener("click", () => this.applyShield(60));
        this.shield4h.addEventListener("click", () => this.applyShield(240));
        this.shield12h.addEventListener("click", () => this.applyShield(720));
        this.shield24h.addEventListener("click", () => this.applyShield(1440));
    },

    // ============================================================
    // TILE CHECKING (LAND NODE VERSION)
    // ============================================================
    checkTile() {
        const tileId = parseInt(this.tileInput.value, 10);

        if (isNaN(tileId) || tileId <= 0) {
            this.tileResult.textContent = "Invalid tile number.";
            this.tileResult.className = "tile-result invalid";
            return;
        }

        const node = MapOverlay.getTileNode(tileId);

        if (!node) {
            this.tileResult.textContent = "Tile does not exist.";
            this.tileResult.className = "tile-result invalid";
            return;
        }

        if (node.occupied) {
            this.tileResult.textContent = "Tile is occupied.";
            this.tileResult.className = "tile-result occupied";
        } else {
            this.tileResult.textContent = "Tile is available.";
            this.tileResult.className = "tile-result available";
        }
    },

    // ============================================================
    // TELEPORT LOGIC (LAND NODE WORLD)
    // ============================================================
    handleTeleport() {
        const tileId = parseInt(this.tileInput.value, 10);
        const player = GameEngine.state.player;

        if (!player) {
            console.error("[TeleportPanel] No player loaded.");
            return;
        }

        // Typed teleport
        if (!isNaN(tileId)) {
            const node = MapOverlay.getTileNode(tileId);

            if (!node) {
                this.tileResult.textContent = "Tile does not exist.";
                this.tileResult.className = "tile-result invalid";
                return;
            }

            if (node.occupied && node.id !== player.tileId) {
                this.tileResult.textContent = "Tile is occupied.";
                this.tileResult.className = "tile-result occupied";
                return;
            }

            // Perform teleport
            PlayerPlacementEngine.handleTeleportToTile(player, tileId);

            // Update borders
            if (typeof updateTerritoryBorders === "function") {
                updateTerritoryBorders();
            }

            // Apply shield
            GameEngine.applyShield(30);

            // Save + notify
            EventBus.emit("playerUpdated", player);
            return;
        }

        // Random teleport
        const randomNode = MapOverlay.getRandomFreeTile();
        if (!randomNode) {
            this.tileResult.textContent = "No free tiles available.";
            this.tileResult.className = "tile-result invalid";
            return;
        }

        PlayerPlacementEngine.handleTeleportToTile(player, randomNode.id);

        if (typeof updateTerritoryBorders === "function") {
            updateTerritoryBorders();
        }

        GameEngine.applyShield(30);
        EventBus.emit("playerUpdated", player);
    },

    // ============================================================
    // SHIELD BUTTONS (NO TELEPORT)
    // ============================================================
    applyShield(minutes) {
        GameEngine.applyShield(minutes);
    }
};

// ============================================================
// GLOBAL REGISTRATION
// PanelManager will call teleportPanel.onOpen() automatically.
// ============================================================
window.teleportPanel = TeleportPanel;
