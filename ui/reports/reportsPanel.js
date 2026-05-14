// =======================================================
// SHADOWSKINGS — UNIFIED REPORTS PANEL
// =======================================================

const ReportsPanel = (function () {

    let allReports = [];
    let currentCategory = "all";
    let searchTerm = "";
    const selectedIds = new Set();

    // =======================================================
    // INIT
    // =======================================================
    function init() {
        console.log("Unified ReportsPanel initialized");

        // Load any reports already in the global buffer
        const buffer = window.ReportBuffer || [];
        allReports = Array.isArray(buffer) ? [...buffer] : [];

        // Optional: inject a fake report for testing
        allReports.push({
            id: Date.now(),
            category: "scouting",
            type: "scout_shadowmere",
            origin: { x: 12, y: 44 },
            target: { x: 15, y: 47 },
            selection: {
                kind: "tile",
                worldX: 15,
                worldY: 47,
                isStash: false
            },
            payload: {
                success: true,
                goldFound: 120,
                thievesLost: 1,
                notes: "Enemy movement detected near the ridge."
            },
            createdAt: Date.now()
        });

        bindControls();
        renderReports();
    }

    // =======================================================
    // DOM BINDING
    // =======================================================
    function bindControls() {
        const filtersContainer = document.getElementById("reports-filters");
        const searchInput = document.getElementById("reports-search");
        const deleteAllBtn = document.getElementById("reports-delete-all");
        const deleteSelectedBtn = document.getElementById("reports-delete-selected");
        const forwardSelectedBtn = document.getElementById("reports-forward-selected");

        const closeModalBtn = document.getElementById("send-report-close");
        const confirmSendBtn = document.getElementById("send-report-confirm");
        const backdrop = document.querySelector(".send-report-backdrop");

        const closePanelBtn = document.getElementById("reports-close-btn");
        if (closePanelBtn) {
            closePanelBtn.addEventListener("click", () => PanelManager.close());
        }

        if (filtersContainer) {
            filtersContainer.addEventListener("click", (e) => {
                const btn = e.target.closest(".filter-btn");
                if (!btn) return;

                const category = btn.getAttribute("data-category");
                if (!category) return;

                currentCategory = category;
                updateFilterButtons(filtersContainer, category);
                renderReports();
            });
        }

        if (searchInput) {
            searchInput.addEventListener("input", (e) => {
                searchTerm = e.target.value.trim().toLowerCase();
                renderReports();
            });
        }

        if (deleteAllBtn) {
            deleteAllBtn.addEventListener("click", () => {
                if (!allReports.length) return;
                if (!confirm("Delete ALL reports? This cannot be undone.")) return;

                allReports = [];
                selectedIds.clear();
                syncBufferAndPersist();
                renderReports();
            });
        }

        if (deleteSelectedBtn) {
            deleteSelectedBtn.addEventListener("click", () => {
                if (!selectedIds.size) return;
                if (!confirm("Delete all selected reports?")) return;

                allReports = allReports.filter(r => !selectedIds.has(getReportId(r)));
                selectedIds.clear();
                syncBufferAndPersist();
                renderReports();
            });
        }

        if (forwardSelectedBtn) {
            forwardSelectedBtn.addEventListener("click", () => {
                if (!selectedIds.size) return;
                openForwardModal();
            });
        }

        if (closeModalBtn) closeModalBtn.addEventListener("click", hideForwardModal);
        if (backdrop) backdrop.addEventListener("click", hideForwardModal);
        if (confirmSendBtn) confirmSendBtn.addEventListener("click", sendForwardedReports);
    }

    function updateFilterButtons(container, activeCategory) {
        container.querySelectorAll(".filter-btn").forEach(btn => {
            const cat = btn.getAttribute("data-category");
            if (cat === activeCategory) btn.classList.add("active");
            else btn.classList.remove("active");
        });
    }

    // =======================================================
    // RENDER
    // =======================================================
    function renderReports() {
        const el = document.getElementById("reports-list");
        if (!el) return;

        updateActionsBar();

        if (!allReports.length) {
            el.innerHTML = `<div class="empty">No reports available.</div>`;
            return;
        }

        let filtered = allReports.filter(r => {
            if (currentCategory === "all") return true;
            if (!r.category) return false;
            if (currentCategory === "tactical") {
                return r.category === "tactical" || r.category === "tactical_combat";
            }
            return r.category === currentCategory;
        });

        if (searchTerm) {
            const term = searchTerm;
            filtered = filtered.filter(r => {
                const parts = [];

                parts.push(r.category || "");
                parts.push(r.type || "");

                if (r.origin) parts.push(`${r.origin.x},${r.origin.y}`);
                if (r.target) parts.push(`${r.target.x},${r.target.y}`);

                if (r.payload) {
                    try { parts.push(JSON.stringify(r.payload)); } catch {}
                }

                if (r.selection) {
                    try { parts.push(JSON.stringify(r.selection)); } catch {}
                }

                return parts.join(" ").toLowerCase().includes(term);
            });
        }

        if (!filtered.length) {
            el.innerHTML = `<div class="empty">No reports match your filters.</div>`;
            return;
        }

        filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        el.innerHTML = "";
        filtered.forEach(report => el.appendChild(buildReportEntry(report)));
    }

    function buildReportEntry(report) {
        const id = getReportId(report);
        const date = report.createdAt
            ? new Date(report.createdAt).toLocaleString()
            : "Unknown time";

        const entry = document.createElement("div");
        entry.className = "report-entry collapsed";
        entry.dataset.id = id;

        const header = document.createElement("div");
        header.className = "report-header";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "report-select";
        checkbox.checked = selectedIds.has(id);
        checkbox.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleSelection(id, checkbox.checked);
        });

        const categorySpan = document.createElement("span");
        categorySpan.className = "report-category";
        categorySpan.textContent = (report.category || "unknown").toUpperCase();

        const summarySpan = document.createElement("span");
        summarySpan.className = "report-summary";
        summarySpan.textContent = buildSummary(report);

        const timeSpan = document.createElement("span");
        timeSpan.className = "report-time";
        timeSpan.textContent = date;

        header.appendChild(checkbox);
        header.appendChild(categorySpan);
        header.appendChild(summarySpan);
        header.appendChild(timeSpan);

        header.addEventListener("click", () => entry.classList.toggle("collapsed"));
        entry.addEventListener("dblclick", () => entry.classList.remove("collapsed"));

        const body = document.createElement("div");
        body.className = "report-body";

        body.innerHTML = `
            <div class="report-section"><strong>Type:</strong> ${report.type || "Unknown"}</div>
            <div class="report-section"><strong>Origin:</strong> ${formatCoords(report.origin)}</div>
            <div class="report-section"><strong>Target:</strong> ${formatCoords(report.target)}</div>
            <div class="report-section"><strong>Selection:</strong><br>${formatSelection(report.selection)}</div>
            <div class="report-section"><strong>Payload:</strong><br>${formatPayload(report.payload)}</div>
        `;

        entry.appendChild(header);
        entry.appendChild(body);

        return entry;
    }

    function buildSummary(report) {
        const parts = [];

        if (report.type) parts.push(report.type);

        if (report.origin && report.target) {
            parts.push(`(${report.origin.x},${report.origin.y}) → (${report.target.x},${report.target.y})`);
        } else if (report.target) {
            parts.push(`Target: (${report.target.x},${report.target.y})`);
        }

        return parts.join(" • ") || "Report";
    }

    // =======================================================
    // SELECTION + ACTION BAR
    // =======================================================
    function getReportId(report) {
        return report.id || report.createdAt || `${report.category || "report"}_${Math.random()}`;
    }

    function toggleSelection(id, isSelected) {
        if (isSelected) selectedIds.add(id);
        else selectedIds.delete(id);

        updateActionsBar();
    }

    function updateActionsBar() {
        const bar = document.getElementById("reports-actions");
        const countSpan = document.getElementById("reports-selected-count");

        if (!bar || !countSpan) return;

        const count = selectedIds.size;
        countSpan.textContent = `${count} selected`;

        if (count > 0) bar.classList.remove("hidden");
        else bar.classList.add("hidden");
    }

    // =======================================================
    // FORWARDING
    // =======================================================
    function openForwardModal() {
        const modal = document.getElementById("send-report-modal");
        const preview = document.getElementById("send-report-preview");
        const recipientInput = document.getElementById("send-report-recipient");
        const messageInput = document.getElementById("send-report-message");

        if (!modal || !preview) return;

        const selectedReports = allReports.filter(r => selectedIds.has(getReportId(r)));

        preview.innerHTML = selectedReports.map((r, idx) => `
            <div class="report-preview-card">
                <strong>Report #${idx + 1}</strong><br>
                Category: ${r.category || "unknown"}<br>
                Type: ${r.type || "unknown"}<br>
                Origin: ${formatCoords(r.origin)}<br>
                Target: ${formatCoords(r.target)}<br>
            </div>
        `).join("");

        if (recipientInput) recipientInput.value = "";
        if (messageInput) messageInput.value = "";

        modal.classList.remove("hidden");
    }

    function hideForwardModal() {
        const modal = document.getElementById("send-report-modal");
        if (modal) modal.classList.add("hidden");
    }

    function sendForwardedReports() {
        const recipientInput = document.getElementById("send-report-recipient");
        const messageInput = document.getElementById("send-report-message");

        if (!recipientInput) return;

        const recipient = recipientInput.value.trim();
        const message = messageInput ? messageInput.value.trim() : "";

        if (!recipient) {
            alert("Enter a recipient player name.");
            return;
        }

        const selectedReports = allReports.filter(r => selectedIds.has(getReportId(r)));
        if (!selectedReports.length) {
            alert("No reports selected.");
            return;
        }

        const payload = {
            to: recipient,
            from: (window.GameEngine?.state?.player?.name) || "Unknown",
            message,
            reports: selectedReports,
            timestamp: Date.now()
        };

        console.log("[ReportsPanel] Forwarding reports:", payload);

        hideForwardModal();
    }

    // =======================================================
    // HELPERS
    // =======================================================
    function formatCoords(obj) {
        if (!obj) return "Unknown";
        return `(${obj.x}, ${obj.y})`;
    }

    function formatSelection(sel) {
        if (!sel) return "None";

        let html = "";
        html += `Kind: ${sel.kind || "unknown"}<br>`;
        if (sel.worldX !== undefined && sel.worldY !== undefined) {
            html += `X: ${sel.worldX}<br>`;
            html += `Y: ${sel.worldY}<br>`;
        }
        if (sel.isStash) html += `Stash: Yes<br>`;
        return html || "None";
    }

    function formatPayload(payload) {
        if (!payload) return "None";

        let html = "";
        for (const key in payload) {
            if (!payload.hasOwnProperty(key)) continue;
            html += `${key}: ${payload[key]}<br>`;
        }
        return html || "None";
    }

    // =======================================================
    // MUTATION + PERSISTENCE
    // =======================================================
    function syncBufferAndPersist() {
        window.ReportBuffer = [...allReports];

        if (window.ReportEngine?.saveReports) {
            try {
                ReportEngine.saveReports(window.ReportBuffer);
            } catch (e) {
                console.warn("[ReportsPanel] Failed to persist reports:", e);
            }
        }
    }

    return { init };

})();

// =======================================================
// EXPOSE PANEL TO PANELMANAGER (CRITICAL NAME FIX)
// =======================================================
window.reportsPanel = ReportsPanel;   // what PanelManager expects
window.ReportsPanel = ReportsPanel;   // keep this for any existing references
