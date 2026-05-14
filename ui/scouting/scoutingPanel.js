const ScoutingPanel = (function () {

    let currentReport = null;

    function init() {
        console.log("ScoutingPanel initialized");

        const randomBtn = document.getElementById("scout-random-btn");
        const specificBtn = document.getElementById("scout-specific-btn");
        const closeBtn = document.getElementById("scout-report-close");
        const saveBtn = document.getElementById("scout-report-save");
        const sendBtn = document.getElementById("scout-report-send");
        const discardBtn = document.getElementById("scout-report-discard");

        if (randomBtn) randomBtn.addEventListener("click", onScoutRandom);
        if (specificBtn) specificBtn.addEventListener("click", onScoutSpecific);
        if (closeBtn) closeBtn.addEventListener("click", hideReportModal);
        if (discardBtn) discardBtn.addEventListener("click", onDiscardReport);
        if (saveBtn) saveBtn.addEventListener("click", onSaveReport);
        if (sendBtn) sendBtn.addEventListener("click", onSendReport);
    }

    function setStatus(message, isError = false) {
        const el = document.getElementById("scout-status");
        if (!el) return;
        el.textContent = message || "";
        el.classList.toggle("error", !!isError);
    }

    function onScoutRandom() {
        setStatus("");
        const report = GameEngine.scoutKingdom("RANDOM");
        if (!report) {
            setStatus("No kingdoms available to scout.", true);
            return;
        }
        currentReport = report;
        renderReportModal(report);
        showReportModal();
    }

    function onScoutSpecific() {
        setStatus("");
        const input = document.getElementById("scout-kingdom-id");
        if (!input || !input.value) {
            setStatus("Enter a kingdom number to scout.", true);
            return;
        }

        const id = parseInt(input.value, 10);
        if (Number.isNaN(id) || id <= 0) {
            setStatus("Invalid kingdom number.", true);
            return;
        }

        const report = GameEngine.scoutKingdom(id);
        if (!report) {
            setStatus("Kingdom not found.", true);
            return;
        }

        currentReport = report;
        renderReportModal(report);
        showReportModal();
    }

    function renderReportModal(report) {
        const body = document.getElementById("scout-report-body");
        if (!body) return;

        const date = new Date(report.timestamp);

        body.innerHTML = `
            <div class="scout-report-card">
                <div class="scout-report-meta">
                    <div><strong>Kingdom ID:</strong> ${report.kingdomId}</div>
                    <div><strong>Player:</strong> ${report.playerName}</div>
                    <div><strong>Race:</strong> ${report.race}</div>
                    <div><strong>Faction:</strong> ${report.faction}</div>
                    <div><strong>House:</strong> ${report.house}</div>
                    <div><strong>Time:</strong> ${date.toLocaleString()}</div>
                </div>
                <div class="scout-report-stats">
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
            </div>
        `;
    }

    function showReportModal() {
        const modal = document.getElementById("scout-report-modal");
        if (!modal) return;
        modal.classList.remove("hidden");
    }

    function hideReportModal() {
        const modal = document.getElementById("scout-report-modal");
        if (!modal) return;
        modal.classList.add("hidden");
    }

    function onDiscardReport() {
        currentReport = null;
        hideReportModal();
    }

    function onSaveReport() {
        if (!currentReport) return;
        GameEngine.saveScoutReport(currentReport.kingdomId, currentReport);
        setStatus("Report saved to Known Kingdoms.");
        hideReportModal();
    }

    function onSendReport() {
        if (!currentReport) return;
        // hook into your reportsPanel / messaging later
        console.log("Send report (stub):", currentReport);
        setStatus("Report ready to send (wire to reportsPanel).");
    }

    return {
        init
    };
})();

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("scouting-panel")) {
        ScoutingPanel.init();
    }
});
