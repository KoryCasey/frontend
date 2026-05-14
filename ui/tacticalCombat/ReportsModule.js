/* ============================================================
   SHADOWSKINGS — REPORTS MODULE (TRAVEL SYSTEM VERSION)
   Shows active missions + timers
   ============================================================ */

window.ReportsModule = {

    root: null,

    init() {
        this.root = document.getElementById("tac-reports-root");
        this.render();
        setInterval(() => this.render(), 1000);
    },

    render() {
        const marches = GameEngine.state.marches || [];

        if (!marches.length) {
            this.root.innerHTML = `<div class="report-empty">No active missions.</div>`;
            return;
        }

        const now = Date.now();

        this.root.innerHTML = marches.map(m => {
            const remaining =
                m.status === "traveling" ? m.arrivalTime - now :
                m.status === "returning" ? m.returnTime - now :
                0;

            const mins = Math.max(0, Math.floor(remaining / 60000));
            const secs = Math.max(0, Math.floor((remaining % 60000) / 1000));

            return `
                <div class="report-card">
                    <div class="report-title">${m.missionType.toUpperCase()} → ${m.target}</div>
                    <div class="report-status">Status: ${m.status}</div>
                    <div class="report-timer">Time remaining: ${mins}m ${secs}s</div>
                    <div class="report-stacks">
                        ${m.stacks.map(s => `<div>${s.name} (${s.quantity})</div>`).join("")}
                    </div>
                </div>
            `;
        }).join("");
    }
};
