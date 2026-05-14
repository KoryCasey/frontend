console.log("[ShadowNetworkPanel] Loaded");

const ShadowNetworkPanel = (function () {

    // ============================================================
    // STATE
    // ============================================================
    let network = null;
    let playerName = null;
    let role = "spymaster"; // "spymaster" or "agent"

    // ============================================================
    // CLOSE SUPPORT
    // ============================================================
    function close() {
        PanelManager.close();
    }

    // ============================================================
    // HELPERS
    // ============================================================
    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    function formatDate(ts) {
        if (!ts) return "-";
        try {
            return new Date(ts).toLocaleDateString();
        } catch {
            return "-";
        }
    }

    function getContainer() {
        return document.getElementById("sn-dynamic-container");
    }

    // ============================================================
    // TAB SYSTEM
    // ============================================================
    function bindTabs() {
        const tabs = document.querySelectorAll(".sn-tab");
        tabs.forEach(tab => {
            tab.onclick = () => {
                const target = tab.dataset.snTab;
                setActiveTab(target);
            };
        });
    }

    function setActiveTab(name) {
        const tabs = document.querySelectorAll(".sn-tab");
        tabs.forEach(t => {
            if (t.dataset.snTab === name) {
                t.classList.add("sn-tab-active");
            } else {
                t.classList.remove("sn-tab-active");
            }
        });

        if (role === "spymaster") {
            switch (name) {
                case "overview": renderOverviewSpymaster(); break;
                case "agents": renderAgents(); break;
                case "invites": renderInvites(); break;
                case "messages": renderMessagesSpymaster(); break;
                case "logistics": renderLogisticsSpymaster(); break;
                case "operations": renderOperationsSpymaster(); break;
            }
        } else {
            switch (name) {
                case "overview": renderOverviewAgent(); break;
                case "messages": renderMessagesAgent(); break;
                default:
                    renderOverviewAgent();
                    break;
            }
        }
    }

    // ============================================================
    // HEADER RENDER
    // ============================================================
    function renderHeader() {
        if (!network) return;

        setText("sn-network-name", network.name || "Shadow Network");
        setText("sn-network-motto", network.motto ? `"${network.motto}"` : `"No motto set"`);

        const desc = network.description || "No description set.";
        setText("sn-network-description", desc);

        const influence = network.influence ?? 0;
        const risk = network.risk ?? 0;
        const created = formatDate(network.createdAt);

        setText(
            "sn-network-stats",
            `Influence: ${influence} • Risk: ${risk} • Created: ${created}`
        );

        const disbandBtn = document.getElementById("sn-disband-button");
        const editMottoBtn = document.getElementById("sn-edit-motto-button");
        const editDescBtn = document.getElementById("sn-edit-description-button");

        if (role === "spymaster") {
            if (disbandBtn) disbandBtn.style.display = "inline-block";
            if (editMottoBtn) editMottoBtn.style.display = "inline-block";
            if (editDescBtn) editDescBtn.style.display = "inline-block";
        } else {
            if (disbandBtn) disbandBtn.style.display = "none";
            if (editMottoBtn) editMottoBtn.style.display = "none";
            if (editDescBtn) editDescBtn.style.display = "none";
        }
    }

    // ============================================================
    // SPYMASTER — OVERVIEW
    // ============================================================
    function renderOverviewSpymaster() {
        const c = getContainer();
        if (!c || !network) return;

        const totalAgents = (network.agents || []).length;
        const invites = (network.invites || []).length;

        c.innerHTML = `
            <div class="sn-section">
                <div class="sn-section-title">Network Overview</div>
                <div class="sn-overview-grid">
                    <div class="sn-overview-card">
                        <div class="sn-overview-label">Spymaster</div>
                        <div class="sn-overview-value">${network.spymaster}</div>
                    </div>
                    <div class="sn-overview-card">
                        <div class="sn-overview-label">Agents</div>
                        <div class="sn-overview-value">${totalAgents}</div>
                    </div>
                    <div class="sn-overview-card">
                        <div class="sn-overview-label">Pending Invites</div>
                        <div class="sn-overview-value">${invites}</div>
                    </div>
                    <div class="sn-overview-card">
                        <div class="sn-overview-label">Influence</div>
                        <div class="sn-overview-value">${network.influence ?? 0}</div>
                    </div>
                    <div class="sn-overview-card">
                        <div class="sn-overview-label">Risk</div>
                        <div class="sn-overview-value">${network.risk ?? 0}</div>
                    </div>
                </div>
            </div>
        `;
    }

    // ============================================================
    // SPYMASTER — AGENTS
    // ============================================================
    function renderAgents() {
        const c = getContainer();
        if (!c || !network) return;

        const agents = network.agents || [];

        if (role !== "spymaster") {
            renderOverviewAgent();
            return;
        }

        let html = `
            <div class="sn-section">
                <div class="sn-section-title">Agents</div>
        `;

        if (agents.length === 0) {
            html += `<div class="sn-empty">No agents recruited yet.</div></div>`;
            c.innerHTML = html;
            return;
        }

        html += `<div class="sn-agent-list">`;

        agents.forEach(a => {
            const loyalty = a.loyalty ?? 50;
            const activity = a.activity ?? "Unknown";
            const name = a.name;

            html += `
                <div class="sn-agent-row">
                    <div class="sn-agent-main">
                        <div class="sn-agent-name">${name}</div>
                        <div class="sn-agent-meta">
                            <span>Loyalty: ${loyalty}</span>
                            <span>Activity: ${activity}</span>
                        </div>
                    </div>
                    <div class="sn-agent-actions">
                        <button data-sn-kick="${name}">Remove</button>
                    </div>
                </div>
            `;
        });

        html += `</div></div>`;
        c.innerHTML = html;

        c.querySelectorAll("[data-sn-kick]").forEach(btn => {
            btn.onclick = async () => {
                const target = btn.dataset.snKick;
                await ShadowNetworkEngine.kickAgent(network.id, playerName, target);
                await refresh();
            };
        });
    }

    // ============================================================
    // SPYMASTER — INVITES
    // ============================================================
    function renderInvites() {
        const c = getContainer();
        if (!c || !network) return;

        const invites = network.invites || [];

        if (role !== "spymaster") {
            renderOverviewAgent();
            return;
        }

        let html = `
            <div class="sn-section">
                <div class="sn-section-title">Invitations</div>
                <div class="sn-invite-controls">
                    <input id="sn-invite-name-input" type="text" placeholder="Player name..." />
                    <button id="sn-invite-button">Invite</button>
                </div>
        `;

        if (invites.length === 0) {
            html += `<div class="sn-empty">No pending invitations.</div></div>`;
            c.innerHTML = html;
            bindInviteControls();
            return;
        }

        html += `<div class="sn-invite-list">`;

        invites.forEach(name => {
            html += `
                <div class="sn-invite-row">
                    <span class="sn-invite-name">${name}</span>
                    <div class="sn-invite-actions">
                        <button data-sn-cancel="${name}">Cancel</button>
                    </div>
                </div>
            `;
        });

        html += `</div></div>`;
        c.innerHTML = html;

        bindInviteControls();

        c.querySelectorAll("[data-sn-cancel]").forEach(btn => {
            btn.onclick = async () => {
                const target = btn.dataset.snCancel;
                await ShadowNetworkEngine.cancelInvite(network.id, playerName, target);
                await refresh();
            };
        });
    }

    function bindInviteControls() {
        const btn = document.getElementById("sn-invite-button");
        const input = document.getElementById("sn-invite-name-input");
        if (!btn || !input) return;

        btn.onclick = async () => {
            const target = input.value.trim();
            if (!target) return;
            await ShadowNetworkEngine.invitePlayer(network.id, playerName, target);
            input.value = "";
            await refresh();
        };
    }
    // ============================================================
    // SPYMASTER — MESSAGES
    // ============================================================
    function renderMessagesSpymaster() {
        const c = getContainer();
        if (!c || !network) return;

        const messages = ShadowNetworkEngine.getMessagesForSpymaster(network.id, playerName);

        let html = `
            <div class="sn-section">
                <div class="sn-section-title">Messages</div>
                <div class="sn-message-compose">
                    <input id="sn-message-target-input" type="text" placeholder="Agent name..." />
                    <textarea id="sn-message-body-input" placeholder="Enter message..."></textarea>
                    <button id="sn-send-message-button">Send Message</button>
                </div>
        `;

        if (!messages || messages.length === 0) {
            html += `<div class="sn-empty">No messages yet.</div></div>`;
            c.innerHTML = html;
            bindMessageComposeSpymaster();
            return;
        }

        html += `<div class="sn-message-list">`;

        messages.forEach(m => {
            html += `
                <div class="sn-message-row">
                    <div class="sn-message-header">
                        <span class="sn-message-from">From: ${m.from}</span>
                        <span class="sn-message-to">To: ${m.to}</span>
                        <span class="sn-message-time">${formatDate(m.timestamp)}</span>
                    </div>
                    <div class="sn-message-body">${m.body}</div>
                </div>
            `;
        });

        html += `</div></div>`;
        c.innerHTML = html;

        bindMessageComposeSpymaster();
    }

    function bindMessageComposeSpymaster() {
        const targetInput = document.getElementById("sn-message-target-input");
        const bodyInput = document.getElementById("sn-message-body-input");
        const sendBtn = document.getElementById("sn-send-message-button");

        if (!targetInput || !bodyInput || !sendBtn) return;

        sendBtn.onclick = async () => {
            const target = targetInput.value.trim();
            const body = bodyInput.value.trim();
            if (!target || !body) return;

            await ShadowNetworkEngine.sendMessage(network.id, playerName, target, body);
            bodyInput.value = "";
            await refresh();
        };
    }

    // ============================================================
    // SPYMASTER — LOGISTICS
    // ============================================================
    function renderLogisticsSpymaster() {
        const c = getContainer();
        if (!c || !network) return;

        const logs = ShadowNetworkEngine.getLogisticsForSpymaster(network.id, playerName);

        let html = `
            <div class="sn-section">
                <div class="sn-section-title">Logistics</div>
                <div class="sn-logistics-controls">
                    <input id="sn-logistics-target-input" type="text" placeholder="Agent name..." />
                    <input id="sn-logistics-type-input" type="text" placeholder="Type (gold, troops, etc.)" />
                    <input id="sn-logistics-amount-input" type="number" placeholder="Amount" />
                    <button id="sn-send-logistics-button">Send</button>
                </div>
        `;

        if (!logs || logs.length === 0) {
            html += `<div class="sn-empty">No logistics transfers yet.</div></div>`;
            c.innerHTML = html;
            bindLogisticsControls();
            return;
        }

        html += `<div class="sn-logistics-list">`;

        logs.forEach(l => {
            html += `
                <div class="sn-logistics-row">
                    <div class="sn-logistics-main">
                        <span>To: ${l.to}</span>
                        <span>Type: ${l.type}</span>
                        <span>Amount: ${l.amount}</span>
                    </div>
                    <div class="sn-logistics-time">${formatDate(l.timestamp)}</div>
                </div>
            `;
        });

        html += `</div></div>`;
        c.innerHTML = html;

        bindLogisticsControls();
    }

    function bindLogisticsControls() {
        const targetInput = document.getElementById("sn-logistics-target-input");
        const typeInput = document.getElementById("sn-logistics-type-input");
        const amountInput = document.getElementById("sn-logistics-amount-input");
        const sendBtn = document.getElementById("sn-send-logistics-button");

        if (!targetInput || !typeInput || !amountInput || !sendBtn) return;

        sendBtn.onclick = async () => {
            const target = targetInput.value.trim();
            const type = typeInput.value.trim();
            const amount = parseInt(amountInput.value, 10) || 0;
            if (!target || !type || amount <= 0) return;

            await ShadowNetworkEngine.sendLogistics(network.id, playerName, target, type, amount);
            amountInput.value = "";
            await refresh();
        };
    }

    // ============================================================
    // SPYMASTER — OPERATIONS
    // ============================================================
    function renderOperationsSpymaster() {
        const c = getContainer();
        if (!c || !network) return;

        const ops = ShadowNetworkEngine.getOperationsForSpymaster(network.id, playerName);

        let html = `
            <div class="sn-section">
                <div class="sn-section-title">Operations</div>
                <div class="sn-ops-description">
                    Plan covert actions such as infiltration, sabotage, smuggling, and propaganda.
                </div>
                <div class="sn-ops-placeholder">
                    (Operations system UI-ready; hook into game logic as you expand.)
                </div>
        `;

        if (ops && ops.length > 0) {
            html += `<div class="sn-ops-list">`;
            ops.forEach(o => {
                html += `
                    <div class="sn-ops-row">
                        <div class="sn-ops-main">
                            <span>Type: ${o.type}</span>
                            <span>Target: ${o.target}</span>
                            <span>Status: ${o.status}</span>
                        </div>
                        <div class="sn-ops-time">${formatDate(o.createdAt)}</div>
                    </div>
                `;
            });
            html += `</div>`;
        }

        html += `</div>`;
        c.innerHTML = html;
    }

    // ============================================================
    // AGENT — OVERVIEW
    // ============================================================
    function renderOverviewAgent() {
        const c = getContainer();
        if (!c || !network) return;

        c.innerHTML = `
            <div class="sn-section">
                <div class="sn-section-title">Shadow Network</div>
                <div class="sn-agent-overview">
                    <p>You are an Agent of the Shadow Network.</p>
                    <p>Your handler: <span class="sn-highlight">${network.spymaster}</span></p>
                    <p>You cannot see other agents or the full structure of the network.</p>
                </div>
            </div>
        `;
    }

    // ============================================================
    // AGENT — MESSAGES
    // ============================================================
    function renderMessagesAgent() {
        const c = getContainer();
        if (!c || !network) return;

        const messages = ShadowNetworkEngine.getMessagesForAgent(network.id, playerName);

        let html = `
            <div class="sn-section">
                <div class="sn-section-title">Messages</div>
                <div class="sn-message-compose">
                    <textarea id="sn-message-body-input" placeholder="Send a message to your handler..."></textarea>
                    <button id="sn-send-message-button">Send to Handler</button>
                </div>
        `;

        if (!messages || messages.length === 0) {
            html += `<div class="sn-empty">No messages yet.</div></div>`;
            c.innerHTML = html;
            bindMessageComposeAgent();
            return;
        }

        html += `<div class="sn-message-list">`;

        messages.forEach(m => {
            html += `
                <div class="sn-message-row">
                    <div class="sn-message-header">
                        <span class="sn-message-from">From: ${m.from}</span>
                        <span class="sn-message-time">${formatDate(m.timestamp)}</span>
                    </div>
                    <div class="sn-message-body">${m.body}</div>
                </div>
            `;
        });

        html += `</div></div>`;
        c.innerHTML = html;

        bindMessageComposeAgent();
    }

    function bindMessageComposeAgent() {
        const bodyInput = document.getElementById("sn-message-body-input");
        const sendBtn = document.getElementById("sn-send-message-button");

        if (!bodyInput || !sendBtn) return;

        sendBtn.onclick = async () => {
            const body = bodyInput.value.trim();
            if (!body) return;

            await ShadowNetworkEngine.sendMessageToSpymaster(network.id, playerName, body);
            bodyInput.value = "";
            await refresh();
        };
    }

    // ============================================================
    // HEADER ACTIONS
    // ============================================================
    function bindHeaderActions() {
        const editMottoBtn = document.getElementById("sn-edit-motto-button");
        const editDescBtn = document.getElementById("sn-edit-description-button");
        const disbandBtn = document.getElementById("sn-disband-button");

        if (editMottoBtn) {
            editMottoBtn.onclick = async () => {
                if (!network || role !== "spymaster") return;
                const val = prompt("Enter new motto:", network.motto || "");
                if (val === null) return;
                network.motto = val;
                await ShadowNetworkEngine.save();
                renderHeader();
            };
        }

        if (editDescBtn) {
            editDescBtn.onclick = async () => {
                if (!network || role !== "spymaster") return;
                const val = prompt("Enter new description:", network.description || "");
                if (val === null) return;
                network.description = val;
                await ShadowNetworkEngine.save();
                renderHeader();
            };
        }

        if (disbandBtn) {
            disbandBtn.onclick = async () => {
                if (!network || role !== "spymaster") return;
                if (!confirm("Disband your Shadow Network?")) return;
                await ShadowNetworkEngine.disbandNetwork(network.id, playerName);
                await refresh();
            };
        }
    }

    // ============================================================
    // REFRESH
    // ============================================================
    async function refresh() {
        await ShadowNetworkEngine.init();

        playerName = ShadowNetworkEngine.getPlayerName();
        network = ShadowNetworkEngine.getNetworkForPlayer(playerName);
        role = ShadowNetworkEngine.getRole(network, playerName);

        if (!network) {
            const panel = document.getElementById("shadow-network-panel");
            if (panel) {
                panel.innerHTML = `
                    <div class="sn-section">
                        <div class="sn-section-title">Shadow Network</div>
                        <p>Unable to load Shadow Network for this player.</p>
                    </div>
                `;
            }
            return;
        }

        renderHeader();

        if (role === "spymaster") {
            setActiveTab("overview");
        } else {
            document.querySelectorAll(".sn-tab").forEach(t => {
                const name = t.dataset.snTab;
                if (name === "overview" || name === "messages") {
                    t.style.display = "inline-flex";
                } else {
                    t.style.display = "none";
                }
            });
            setActiveTab("overview");
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================
    return {
        init: async function () {
            bindTabs();
            bindHeaderActions();
            await refresh();
        },
        onShow: function () {},
        onOpen: function () {},
        close: close
    };

})();

// ============================================================
// EXPORT + REGISTER
// ============================================================
window.ShadowNetworkPanel = ShadowNetworkPanel;
PanelManager.registerPanel("shadowNetworkPanel", ShadowNetworkPanel);
