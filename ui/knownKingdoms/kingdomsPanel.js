// ============================================================
// SHADOWSKINGS — KNOWN KINGDOMS PANEL (CLEAN VERSION)
// ============================================================

window.kingdomsPanel = (function () {

    let selectedKingdomId = null;

    function init() {
        console.log("kingdomsPanel initialized");

        const closeBtn = document.getElementById("kingdoms-overlay-close");
        if (closeBtn) closeBtn.addEventListener("click", hide);

        show();
    }

    function show() {
        const overlay = document.getElementById("kingdoms-panel-overlay");
        if (!overlay) return;

        renderKingdomList();
        overlay.classList.remove("hidden");
    }

    function hide() {
        const overlay = document.getElementById("kingdoms-panel-overlay");
        if (!overlay) return;
        overlay.classList.add("hidden");
    }

    function renderKingdomList() {
        const listEl = document.getElementById("kingdoms-list");
        if (!listEl) return;

        const world = GameEngine.state.data.world;
        if (!world || !Array.isArray(world.kingdoms)) {
            listEl.innerHTML = "<div class='empty'>No kingdoms available.</div>";
            return;
        }

        const kingdomsWithReports = world.kingdoms
            .filter(k => Array.isArray(k.scoutReports) && k.scoutReports.length > 0)
            .map(k => {
                const latest = k.scoutReports.reduce((a, b) => (a.timestamp > b.timestamp ? a : b));
                return { kingdom: k, latest };
            });

        if (kingdomsWithReports.length === 0) {
            listEl.innerHTML = "<div class='empty'>No saved scout reports.</div>";
            selectedKingdomId = null;
            renderKingdomDetail(null);
            return;
        }

        kingdomsWithReports.sort((a, b) => b.latest.timestamp - a.latest.timestamp);

        listEl.innerHTML = "";

        kingdomsWithReports.forEach(({ kingdom, latest }) => {
            const item = document.createElement("div");
            item.className = "kingdom-list-item";
            item.dataset.kingdomId = kingdom.id;

            const date = new Date(latest.timestamp);

            item.innerHTML = `
                <div class="kingdom-list-main">
                    <div class="kingdom-list-name">
                        <span class="kingdom-id">#${kingdom.id}</span>
                        <span class="kingdom-player">${latest.playerName}</span>
                    </div>
                    <div class="kingdom-list-meta">
                        <span class="kingdom-race">${latest.race}</span>
                        <span class="kingdom-faction">${latest.faction}</span>
                        <span class="kingdom-house">${latest.house}</span>
                    </div>
                </div>
                <div class="kingdom-list-time">
                    ${date.toLocaleString()}
                </div>
            `;

            item.addEventListener("click", () => {
                selectedKingdomId = kingdom.id;
                highlightSelected(kingdom.id);
                renderKingdomDetail(kingdom);
            });

            listEl.appendChild(item);
        });

        if (!selectedKingdomId && kingdomsWithReports.length > 0) {
            selectedKingdomId = kingdomsWithReports[0].kingdom.id;
            highlightSelected(selectedKingdomId);
            renderKingdomDetail(kingdomsWithReports[0].kingdom);
        }
    }

    function highlightSelected(kingdomId) {
        const items = document.querySelectorAll(".kingdom-list-item");
        items.forEach(el => {
            el.classList.toggle("selected", parseInt(el.dataset.kingdomId, 10) === kingdomId);
        });
    }

    function renderKingdomDetail(kingdom) {
        const headerEl = document.getElementById("kingdom-detail-header");
        const reportsEl = document.getElementById("kingdom-reports-list");

        if (!headerEl || !reportsEl) return;

        if (!kingdom) {
            headerEl.innerHTML = "";
            reportsEl.innerHTML = "<div class='empty'>Select a kingdom to view reports.</div>";
            return;
        }

        const latest = kingdom.scoutReports.reduce((a, b) => (a.timestamp > b.timestamp ? a : b));

        headerEl.innerHTML = `
            <div class="kingdom-detail-main">
                <div class="kingdom-detail-title">
                    <span class="kingdom-id">#${kingdom.id}</span>
                    <span class="kingdom-player">${latest.playerName}</span>
                </div>
                <div class="kingdom-detail-meta">
                    <span class="kingdom-race">${latest.race}</span>
                    <span class="kingdom-faction">${latest.faction}</span>
                    <span class="kingdom-house">${latest.house}</span>
                </div>
            </div>
            <div class="kingdom-detail-actions">
                <button id="delete-all-reports-btn" class="btn danger">Delete All Reports</button>
            </div>
        `;

        const deleteAllBtn = document.getElementById("delete-all-reports-btn");
        if (deleteAllBtn) {
            deleteAllBtn.addEventListener("click", () => {
                GameEngine.deleteAllScoutReports(kingdom.id);
                renderKingdomList();
                renderKingdomDetail(null);
            });
        }

        const reports = [...kingdom.scoutReports].sort((a, b) => b.timestamp - a.timestamp);

        if (reports.length === 0) {
            reportsEl.innerHTML = "<div class='empty'>No reports for this kingdom.</div>";
            return;
        }

        reportsEl.innerHTML = "";

        reports.forEach(report => {
            const card = document.createElement("div");
            card.className = "kingdom-report-card";

            const date = new Date(report.timestamp);

            card.innerHTML = `
                <div class="report-card-header">
                    <div class="report-card-meta">
                        <div><strong>Time:</strong> ${date.toLocaleString()}</div>
                        <div><strong>Player:</strong> ${report.playerName}</div>
                        <div><strong>Race:</strong> ${report.race}</div>
                        <div><strong>Faction:</strong> ${report.faction}</div>
                        <div><strong>House:</strong> ${report.house}</div>
                    </div>
                    <div class="report-card-actions">
                        <button class="btn secondary report-send-btn" data-report-id="${report.reportId}">Send</button>
                        <button class="btn danger report-delete-btn" data-report-id="${report.reportId}">Delete</button>
                    </div>
                </div>
                <div class="report-card-body">
                    <div><strong>Acres:</strong> ${report.acres}</div>
                    <div><strong>Gold:</strong> ${report.gold}</div>
                    <div><strong>Vault:</strong> ${report.vault}</div>
                    <div><strong>Mana:</strong> ${report.mana}</div>
                    <div><strong>Income:</strong> ${report.income}</div>
                    <div><strong>Upkeep:</strong> ${report.upkeep}</div>
                    <div><strong>Troops:</strong> ${report.troops}</div>
                    <div><strong>Thieves:</strong> ${report.thieves}</div>
                    <div><strong>Army Power:</strong> ${report.armyPower}</div>
                    <div><strong>Defense Power:</strong> ${report.defensePower}</div>
                    <div><strong>Castle:</strong> ${report.castle}</div>
                    <div><strong>Tower:</strong> ${report.tower}</div>
                    <div><strong>Razes:</strong> ${report.razes}</div>
                    <div><strong>Troops Killed:</strong> ${report.troopsKilled}</div>
                    <div><strong>Defensive Kills:</strong> ${report.defensiveKills}</div>
                    <div><strong>Achievements:</strong> ${report.achievements}</div>
                    <div><strong>Title:</strong> ${report.title}</div>
                    <div><strong>Kingdom Level:</strong> ${report.kingdomLevel}</div>
                </div>
            `;

            reportsEl.appendChild(card);
        });

        const deleteBtns = reportsEl.querySelectorAll(".report-delete-btn");
        deleteBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const reportId = btn.dataset.reportId;
                GameEngine.deleteScoutReport(kingdom.id, reportId);
                renderKingdomDetail(GameEngine.getKingdomById(kingdom.id));
                renderKingdomList();
            });
        });

        const sendBtns = reportsEl.querySelectorAll(".report-send-btn");
        sendBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const reportId = btn.dataset.reportId;
                const report = kingdom.scoutReports.find(r => r.reportId === reportId);
                if (!report) return;
                console.log("Send report (stub):", report);
            });
        });
    }

    return {
        init,
        show,
        hide
    };
})();
