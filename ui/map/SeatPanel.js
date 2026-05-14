// ============================================================
// SHADOWSKINGS — UNIFIED SEAT PANEL (WITH OWNERSHIP LOGIC)
// ============================================================

console.log("[SeatPanel] Loaded");

const SeatPanel = (function () {

    let panelEl = null;
    let currentSeatData = null;

    // ------------------------------------------------------------
    // ENSURE PANEL ELEMENT EXISTS (LAZY INIT)
    // ------------------------------------------------------------
    function ensurePanel() {
        if (!panelEl) {
            panelEl = document.getElementById("seat-panel");
            if (!panelEl) {
                console.error("[SeatPanel] ERROR: #seat-panel not found in DOM");
                return false;
            }
        }
        return true;
    }

    // ------------------------------------------------------------
    // INIT
    // ------------------------------------------------------------
    function init() {
        if (!ensurePanel()) return;
        hide();
    }

    // ------------------------------------------------------------
    // SHOW PANEL
    // ------------------------------------------------------------
    function show(seatData) {
        if (!ensurePanel()) return;

        currentSeatData = seatData;

        // Title
        const title = document.getElementById("seat-panel-title");
        if (title) title.innerText = seatData.seatTypeName || "Seat";

        // Owner
        const owner = seatData.owner || {};
        const set = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.innerText = val || "-";
        };

        set("seat-owner-player", owner.playerName);
        set("seat-owner-faction", owner.factionName);
        set("seat-owner-house", owner.houseName);

        // Forces
        renderForces(seatData);

        // Ownership logic
        applyOwnershipRules(seatData);

        // Actions
        setupActions();

        panelEl.style.display = "block";
    }

    // ------------------------------------------------------------
    // HIDE PANEL
    // ------------------------------------------------------------
    function hide() {
        if (!ensurePanel()) return;
        panelEl.style.display = "none";
    }

    // ------------------------------------------------------------
    // RENDER HEROES + TROOPS
    // ------------------------------------------------------------
    function renderForces(seatData) {
        const heroList  = document.getElementById("seat-heroes-list");
        const troopList = document.getElementById("seat-troops-list");

        if (!heroList || !troopList) {
            console.error("[SeatPanel] ERROR: Missing forces containers");
            return;
        }

        heroList.innerHTML = "";
        troopList.innerHTML = "";

        const heroes = seatData.heroes || [];
        const troops = seatData.troops || [];

        // Heroes
        if (heroes.length === 0) {
            heroList.innerHTML = `<div class="seat-force-empty">No hero stationed</div>`;
        } else {
            heroes.forEach(h => {
                const row = document.createElement("div");
                row.className = "seat-force-row";
                row.innerHTML = `
                    <input type="checkbox" class="seat-force-checkbox" data-type="hero" data-id="${h.id}">
                    <span>${h.name} — Hero • Tier ${h.tier} • Qty: ${h.qty}</span>
                `;
                heroList.appendChild(row);
            });
        }

        // Troops
        troops.forEach(t => {
            const row = document.createElement("div");
            row.className = "seat-force-row";
            row.innerHTML = `
                <input type="checkbox" class="seat-force-checkbox" data-type="troop" data-id="${t.id}">
                <span>${t.name} — ${t.role} • Tier ${t.tier} • Qty: ${t.qty}</span>
            `;
            troopList.appendChild(row);
        });
    }

    // ------------------------------------------------------------
    // OWNERSHIP LOGIC (RESTORED)
    // ------------------------------------------------------------
    function applyOwnershipRules(seatData) {
        const owner = seatData.owner || {};
        const myId = window.Player?.id || null;
        const myFaction = window.Player?.factionName || null;

        const attackBtn    = document.getElementById("seat-action-attack");
        const recallBtn    = document.getElementById("seat-action-recall");
        const unassignBtn  = document.getElementById("seat-action-unassign");
        const claimBtn     = document.getElementById("seat-action-claim");

        // Hide all buttons first
        [attackBtn, recallBtn, unassignBtn, claimBtn].forEach(btn => {
            if (btn) btn.style.display = "none";
        });

        // 1. UNCLAIMED SEAT
        if (!owner.playerName || owner.playerName === "Unclaimed") {
            if (claimBtn) claimBtn.style.display = "block";
            return;
        }

        // 2. YOU OWN THE SEAT
        if (owner.playerId === myId) {
            if (recallBtn) recallBtn.style.display = "block";
            if (unassignBtn) unassignBtn.style.display = "block";
            return;
        }

        // 3. SAME FACTION (ALLY)
        if (owner.factionName && owner.factionName === myFaction) {
            // Allies: no attack, no claim
            return;
        }

        // 4. ENEMY SEAT
        if (attackBtn) attackBtn.style.display = "block";
    }

    // ------------------------------------------------------------
    // GET SELECTED HEROES + TROOPS
    // ------------------------------------------------------------
    function getSelectedForces() {
        if (!ensurePanel()) return [];

        const boxes = panelEl.querySelectorAll(".seat-force-checkbox:checked");
        const selected = [];

        boxes.forEach(cb => {
            selected.push({
                type: cb.dataset.type,
                id: cb.dataset.id
            });
        });

        return selected;
    }

    // ------------------------------------------------------------
    // ACTION BUTTONS
    // ------------------------------------------------------------
    function setupActions() {
        const attackBtn    = document.getElementById("seat-action-attack");
        const recallBtn    = document.getElementById("seat-action-recall");
        const unassignBtn  = document.getElementById("seat-action-unassign");
        const selectAllBtn = document.getElementById("seat-select-all");
        const claimBtn     = document.getElementById("seat-action-claim");

        if (!attackBtn || !recallBtn || !unassignBtn || !selectAllBtn) {
            console.error("[SeatPanel] ERROR: Missing action buttons");
            return;
        }

        attackBtn.onclick = () => {
            console.log("[SeatPanel] Attack clicked:", getSelectedForces());
        };

        recallBtn.onclick = () => {
            console.log("[SeatPanel] Recall clicked:", getSelectedForces());
        };

        unassignBtn.onclick = () => {
            console.log("[SeatPanel] Unassign clicked:", getSelectedForces());
        };

        if (claimBtn) {
            claimBtn.onclick = () => {
                console.log("[SeatPanel] Claim clicked");
            };
        }

        selectAllBtn.onclick = () => {
            if (!ensurePanel()) return;
            const boxes = panelEl.querySelectorAll(".seat-force-checkbox");
            boxes.forEach(b => b.checked = true);
        };
    }

    // ------------------------------------------------------------
    // PUBLIC API
    // ------------------------------------------------------------
    return {
        init,
        show,
        hide
    };

})();

window.SeatPanel = SeatPanel;
