/* ============================================================
   SHADOWSKINGS — BATTLE REPORT PANEL (GLOBAL VERSION)
   ============================================================ */

window.BattleReportPanel = {

    panelId: "battleReportPanel",

    onLoad() {},

    onOpen(payload) {
        if (!payload || !payload.combatResult) {
            console.warn("battleReportPanel opened without combatResult payload.");
            return;
        }

        const result = payload.combatResult;

        renderOutcome(result);
        renderRewards(result.reward);
        renderCombatLog(result.log);
    },

    onClose() {}
};

function renderOutcome(result) {
    const banner = document.querySelector("#battle-report-outcome");
    if (!banner) return;

    if (result.victory) {
        banner.textContent = "Victory!";
        banner.classList.remove("defeat");
        banner.classList.add("victory");
    } else {
        banner.textContent = "Defeat...";
        banner.classList.remove("victory");
        banner.classList.add("defeat");
    }
}

function renderRewards(reward) {
    const container = document.querySelector("#battle-report-rewards");
    if (!container) return;

    container.innerHTML = "";

    if (!reward) {
        container.textContent = "No rewards.";
        return;
    }

    const lines = [];

    if (reward.gold) lines.push(`Gold: +${reward.gold}`);
    if (reward.xp) lines.push(`Realm XP: +${reward.xp}`);
    if (reward.heroXp) lines.push(`Hero XP: +${reward.heroXp}`);
    if (reward.gear) lines.push(`Gear: ${reward.gear.id} (${reward.gear.rarity})`);

    lines.forEach(text => {
        const div = document.createElement("div");
        div.textContent = text;
        container.appendChild(div);
    });
}

function renderCombatLog(log) {
    const container = document.querySelector("#battle-report-log");
    if (!container) return;

    container.innerHTML = "";

    if (!Array.isArray(log) || log.length === 0) {
        container.textContent = "No combat log available.";
        return;
    }

    log.forEach(line => {
        const div = document.createElement("div");
        div.textContent = line;
        container.appendChild(div);
    });

    container.scrollTop = container.scrollHeight;
}
