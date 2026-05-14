// ======================================================================
// SHADOWSKINGS — ARCANE COMMAND PANEL (FINAL CAMERA-SAFE VERSION)
// ======================================================================

const arcanePanel = {

    initialized: false,
    target: null,
    lastDetails: null,

    init() {
        if (this.initialized) return;
        this.initialized = true;

        this.cacheElements();
        this.bindAllButtons();
        this.updateTargetUI();
        this.clearDetails();
    },

    onOpen(payload) {

        // ⭐ USE SAME CAMERA SAVE SYSTEM AS ATTACK PANEL
        if (window.worldMapState?.camera) {
            window.__lastSavedCamera = {
                x: worldMapState.camera.x,
                y: worldMapState.camera.y,
                zoom: worldMapState.camera.zoom
            };
        }

        // ⭐ Close map overlay + engine + input + canvas
        if (window.Overlay?.close) Overlay.close();
        if (window.mapOverlay?.onHide) mapOverlay.onHide();
        if (window.mapEngine) mapEngine.active = false;
        if (window.inputHandler) inputHandler.active = false;

        const canvas = document.getElementById("map-canvas");
        if (canvas) canvas.remove();

        this.cacheElements();
        this.bindAllButtons();

        if (payload) this.setTargetFromMap(payload);

        this.updateTargetUI();
    },

    setTargetFromMap(selection) {
        this.target = {
            id: selection.id ?? null,
            kind: selection.kind ?? "unknown",
            x: selection.worldX ?? 0,
            y: selection.worldY ?? 0
        };

        this.updateTargetUI();
    },

    cacheElements() {
        this.elTarget     = document.getElementById("arcane-target-info");
        this.elDetails    = document.getElementById("arcane-spell-details");
        this.shieldStatus = document.getElementById("arcane-shield-status");
        this.closeBtn     = document.getElementById("arcane-close-btn");

        this.spellButtons  = document.querySelectorAll("[data-spell]");
        this.summonButtons = document.querySelectorAll("[data-summon]");
        this.ritualButtons = document.querySelectorAll("[data-ritual]");

        // ⭐ Shield buttons
        this.shieldButtons = document.querySelectorAll("[data-minutes][data-mana]");
    },

    bindAllButtons() {
        this.bindSpellButtons();
        this.bindSummonButtons();
        this.bindRitualButtons();
        this.bindShieldButtons();
        this.bindCloseButton();
    },

    isUnlockedSafe(id) {
        try {
            const player = GameEngine.state.player;
            if (!player || !player.research) return true;
            return ArcaneUnlocks.isUnlocked(player.research, id);
        } catch {
            return true;
        }
    },

    bindSpellButtons() {
        this.spellButtons.forEach(btn => {
            const id = btn.getAttribute("data-spell");
            if (!this.isUnlockedSafe(id)) return btn.style.display = "none";

            btn.onclick      = () => this.castSpell(id);
            btn.onmouseenter = () => this.showInfo(id);
            btn.onmouseleave = () => this.keepLastDetails();
        });
    },

    bindSummonButtons() {
        this.summonButtons.forEach(btn => {
            const id = btn.getAttribute("data-summon");
            if (!this.isUnlockedSafe(id)) return btn.style.display = "none";

            btn.onclick      = () => this.castSummon(id);
            btn.onmouseenter = () => this.showInfo(id);
            btn.onmouseleave = () => this.keepLastDetails();
        });
    },

    bindRitualButtons() {
        this.ritualButtons.forEach(btn => {
            const id = btn.getAttribute("data-ritual");
            if (!this.isUnlockedSafe(id)) return btn.style.display = "none";

            btn.onclick      = () => this.castRitual(id);
            btn.onmouseenter = () => this.showInfo(id);
            btn.onmouseleave = () => this.keepLastDetails();
        });
    },

    bindShieldButtons() {
        this.shieldButtons.forEach(btn => {
            const minutes = parseInt(btn.dataset.minutes, 10);
            const mana    = parseInt(btn.dataset.mana, 10);

            btn.onclick      = () => this.tryShield(minutes, mana);
            btn.onmouseenter = () => this.showShieldInfo(minutes, mana);
            btn.onmouseleave = () => this.keepLastDetails();
        });
    },

    // ⭐ FIX: Close Arcane → Return to MAP, not Throne Room
    bindCloseButton() {
        if (!this.closeBtn) return;

        this.closeBtn.onclick = () => {

            // ⭐ DO NOT CLEAR CAMERA — LET GLOBAL RESTORE HANDLE IT

            // Re-open the map overlay
            Overlay.open("mapOverlay");

            // ⭐ Re-enable map engine + input
            if (window.mapEngine) mapEngine.active = true;
            if (window.inputHandler) inputHandler.active = true;
        };
    },

    updateTargetUI() {
        if (!this.elTarget) return;

        if (!this.target) {
            this.elTarget.innerHTML = `<div class="tline">No target selected.</div>`;
            return;
        }

        this.elTarget.innerHTML = `
            <div class="tline"><strong>Type:</strong> ${this.target.kind}</div>
            <div class="tline"><strong>ID:</strong> ${this.target.id}</div>
            <div class="tline"><strong>X:</strong> ${Math.round(this.target.x)}</div>
            <div class="tline"><strong>Y:</strong> ${Math.round(this.target.y)}</div>
        `;
    },

    castSpell(id) {
        if (!this.target) return;
        ArcaneFX.cast(id, this.target);
        this.showInfo(id);
    },

    castSummon(id) {
        if (!this.target) return;
        ArcaneFX.summon(id, this.target);
        this.showInfo(id);
    },

    castRitual(id) {
        if (!this.target) return;
        ArcaneFX.ritual(id, this.target);
        this.showInfo(id);
    },

    tryShield(minutes, manaCost) {
        const player = GameEngine.state.player;
        if (!player) return;

        if (player.mana < manaCost) {
            if (this.elDetails) {
                this.elDetails.innerHTML =
                    `<div class="dline">Not enough mana. Requires ${manaCost}.</div>`;
            }
            return;
        }

        player.mana -= manaCost;

        GameEngine.applyShield(minutes, this.target);

        ArcaneFX.shield("#6d28d9", this.target, minutes);

        if (this.shieldStatus)
            this.shieldStatus.textContent =
                `Shield applied for ${minutes} minutes. Mana used: ${manaCost}.`;

        EventBus.emit("playerUpdated", player);
        SaveSystem.savePlayer();
    },

    clearDetails() {
        if (!this.elDetails) return;

        this.elDetails.innerHTML =
            `<div class="dline">Hover or click a spell, summon, ritual, or shield to see details.</div>`;

        this.lastDetails = this.elDetails.innerHTML;
    },

    keepLastDetails() {
        if (this.lastDetails && this.elDetails)
            this.elDetails.innerHTML = this.lastDetails;
    },

    showInfo(id) {
        if (!this.elDetails) return;

        const data =
            ArcaneData.spells.find(s => s.id === id) ||
            ArcaneData.summons.find(s => s.id === id) ||
            ArcaneData.rituals.find(s => s.id === id) ||
            ArcaneData.worldSpells.find(s => s.id === id);

        if (!data) {
            this.elDetails.innerHTML = `<div class="dline">No data found for ${id}.</div>`;
            this.lastDetails = this.elDetails.innerHTML;
            return;
        }

        this.elDetails.innerHTML = `
            <div class="dline"><strong>${data.name}</strong></div>
            <div class="dline">${data.description}</div>
            <div class="dline"><strong>Category:</strong> ${data.category}</div>
            <div class="dline"><strong>Element:</strong> ${data.element ?? "—"}</div>
            <div class="dline"><strong>Radius:</strong> ${data.radius}</div>
            <div class="dline"><strong>Duration:</strong> ${data.duration}</div>
        `;

        this.lastDetails = this.elDetails.innerHTML;
    },

    showShieldInfo(minutes, manaCost) {
        if (!this.elDetails) return;

        this.elDetails.innerHTML = `
            <div class="dline"><strong>Arcane Shield</strong></div>
            <div class="dline">Duration: ${minutes} minutes</div>
            <div class="dline">Mana Cost: ${manaCost}</div>
            <div class="dline"><strong>Category:</strong> shield</div>
        `;
        this.lastDetails = this.elDetails.innerHTML;
    }
};

PanelManager.registerPanel("arcanePanel", arcanePanel);
window.arcanePanel = arcanePanel;
