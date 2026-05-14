// E:\Shadowskings_1.0\ui\factions\manageFactionPanel.js
console.log("[ManageFactionPanel] Loaded");

const ManageFactionPanel = (function () {

    let faction = null;
    let playerName = null;

    // ============================================================
    // HELPERS
    // ============================================================
    function rankIcon(role) {
        switch (role) {
            case "general": return "assets/rank/general.png";
            case "officer": return "assets/rank/officer.png";
            default: return "assets/rank/unclaimed.png";
        }
    }

    // ============================================================
    // HEADER RENDER
    // ============================================================
    function renderHeader() {
        if (!faction) return;

        document.getElementById("mf-faction-name").textContent = faction.name;
        document.getElementById("mf-faction-motto").textContent =
            faction.motto ? `"${faction.motto}"` : `"No motto set"`;
        document.getElementById("mf-faction-description").textContent =
            faction.description || "No description set.";

        const house = faction.houseId ? faction.houseId : "None";
        document.getElementById("mf-faction-house").textContent = "House: " + house;

        const total = 1 + faction.officers.length + faction.members.length;
        const created = faction.createdAt
            ? new Date(faction.createdAt).toLocaleDateString()
            : "-";

        document.getElementById("mf-faction-stats").textContent =
            `Members: ${total} • Created: ${created}`;
    }

    // ============================================================
    // LEADERSHIP RENDER
    // ============================================================
    function renderLeadership() {
        const generalSlot = document.getElementById("mf-general-slot");
        const officerSlots = document.getElementById("mf-officer-slots");

        generalSlot.innerHTML = "";
        officerSlots.innerHTML = "";

        // General
        const g = document.createElement("div");
        g.className = "mf-slot-entry";

        const gIcon = document.createElement("div");
        gIcon.className = "mf-rank-icon";
        gIcon.style.backgroundImage = `url(${rankIcon("general")})`;

        const gName = document.createElement("span");
        gName.textContent = faction.general;

        g.appendChild(gIcon);
        g.appendChild(gName);

        generalSlot.appendChild(g);

        // Officers
        for (let i = 0; i < 4; i++) {
            const slot = document.createElement("div");
            slot.className = "mf-slot-entry";

            const icon = document.createElement("div");
            icon.className = "mf-rank-icon";
            icon.style.backgroundImage = `url(${rankIcon("officer")})`;

            const name = document.createElement("span");

            if (faction.officers[i]) {
                name.textContent = faction.officers[i];
            } else {
                name.textContent = "Empty";
                slot.classList.add("mf-slot-empty");
            }

            slot.appendChild(icon);
            slot.appendChild(name);
            officerSlots.appendChild(slot);
        }
    }

    // ============================================================
    // MEMBERS RENDER
    // ============================================================
    function renderMembers() {
        const list = document.getElementById("mf-members-list");
        list.innerHTML = "";

        if (!faction) return;

        function addRow(name, r) {
            const row = document.createElement("div");
            row.className = "mf-member-row";

            const info = document.createElement("div");
            info.className = "mf-member-info";

            const icon = document.createElement("div");
            icon.className = "mf-rank-icon";
            icon.style.backgroundImage = `url(${rankIcon(r)})`;

            const nameSpan = document.createElement("span");
            nameSpan.className = "mf-member-name";
            nameSpan.textContent = name;

            const roleSpan = document.createElement("span");
            roleSpan.className = "mf-member-role";
            roleSpan.textContent = r.charAt(0).toUpperCase() + r.slice(1);

            info.appendChild(icon);
            info.appendChild(nameSpan);
            info.appendChild(roleSpan);

            const actions = document.createElement("div");
            actions.className = "mf-member-actions";

            if (name !== playerName) {

                if (FactionEngine.canPromote(faction, playerName, name)) {
                    const btn = document.createElement("button");
                    btn.textContent = "Promote";
                    btn.onclick = async () => {
                        await FactionEngine.promoteMember(faction.id, playerName, name);
                        await refresh();
                    };
                    actions.appendChild(btn);
                }

                if (FactionEngine.canDemote(faction, playerName, name)) {
                    const btn = document.createElement("button");
                    btn.textContent = "Demote";
                    btn.onclick = async () => {
                        await FactionEngine.demoteMember(faction.id, playerName, name);
                        await refresh();
                    };
                    actions.appendChild(btn);
                }

                if (FactionEngine.canKick(faction, playerName, name)) {
                    const btn = document.createElement("button");
                    btn.textContent = "Kick";
                    btn.onclick = async () => {
                        await FactionEngine.kickMember(faction.id, playerName, name);
                        await refresh();
                    };
                    actions.appendChild(btn);
                }
            }

            row.appendChild(info);
            row.appendChild(actions);
            list.appendChild(row);
        }

        // General
        addRow(faction.general, "general");

        // Officers
        faction.officers.forEach(o => addRow(o, "officer"));

        // Members
        faction.members.forEach(m => addRow(m, "member"));
    }

    // ============================================================
    // INVITES RENDER
    // ============================================================
    function renderInvites() {
        const list = document.getElementById("mf-invites-list");
        list.innerHTML = "";

        if (!faction) return;

        const invites = faction.invites || [];
        const role = FactionEngine.getRole(faction, playerName);

        if (invites.length === 0) {
            const empty = document.createElement("div");
            empty.className = "mf-invite-row";
            empty.textContent = "No pending invites.";
            list.appendChild(empty);
            return;
        }

        invites.forEach(name => {
            const row = document.createElement("div");
            row.className = "mf-invite-row";

            const label = document.createElement("span");
            label.textContent = name;

            const actions = document.createElement("div");

            if (role === "general" || role === "officer") {
                const accept = document.createElement("button");
                accept.textContent = "Accept";
                accept.onclick = async () => {
                    await FactionEngine.acceptInvite(faction.id, name);
                    await refresh();
                };

                const decline = document.createElement("button");
                decline.textContent = "Decline";
                decline.onclick = async () => {
                    await FactionEngine.declineInvite(faction.id, name);
                    await refresh();
                };

                actions.appendChild(accept);
                actions.appendChild(decline);
            }

            row.appendChild(label);
            row.appendChild(actions);
            list.appendChild(row);
        });
    }

    // ============================================================
    // ACTION BUTTONS
    // ============================================================
    function bindActions() {

        document.getElementById("mf-invite-button").onclick = async () => {
            if (!faction) return;
            const input = document.getElementById("mf-invite-name-input");
            const target = input.value.trim();
            if (!target) return;

            await FactionEngine.invitePlayer(faction.id, playerName, target);
            input.value = "";
            await refresh();
        };

        // ⭐ UPDATED — LEAVE FACTION (backend + local)
        document.getElementById("mf-leave-button").onclick = async () => {
            if (!faction) return;

            // Local engine leave
            await FactionEngine.leaveFaction(faction.id, playerName);

            // Backend save
            try {
                await fetch("/api/characters/leaveFaction", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": localStorage.getItem("token")
                    },
                    body: JSON.stringify({
                        characterId: GameEngine.state.player._id
                    })
                });
            } catch (err) {
                console.error("Backend leaveFaction error:", err);
            }

            // Update local player state
            GameEngine.state.player.factionId = null;
            GameEngine.notifyPlayerUpdated();
            SaveSystem.savePlayer();

            await refresh();
        };

        document.getElementById("mf-disband-button").onclick = async () => {
            if (!faction) return;
            if (!confirm("Disband faction?")) return;
            await FactionEngine.disbandFaction(faction.id, playerName);
            await refresh();
        };

        document.getElementById("mf-edit-motto-button").onclick = async () => {
            if (!faction) return;
            const val = prompt("Enter new motto:", faction.motto || "");
            if (val === null) return;
            faction.motto = val;
            await FactionEngine.save();
            renderHeader();
        };

        document.getElementById("mf-edit-description-button").onclick = async () => {
            if (!faction) return;
            const val = prompt("Enter new description:", faction.description || "");
            if (val === null) return;
            faction.description = val;
            await FactionEngine.save();
            renderHeader();
        };
    }

    // ============================================================
    // REFRESH
    // ============================================================
    async function refresh() {
        await FactionEngine.init();
        playerName = FactionEngine.getPlayerName();
        faction = FactionEngine.getFactionForPlayer(playerName);

        if (!faction) {
            const panel = document.getElementById("manage-faction-panel");
            if (panel) {
                panel.innerHTML = `
                    <div class="mf-section">
                        <div class="mf-section-title">Faction Management</div>
                        <p>You are not currently in a faction.</p>
                    </div>
                `;
            }
            return;
        }

        renderHeader();
        renderLeadership();
        renderMembers();
        renderInvites();
    }

    // ============================================================
    // PUBLIC API
    // ============================================================
    return {
        init: async function () {
            await refresh();
            bindActions();
        }
    };

})();

window.ManageFactionPanel = ManageFactionPanel;
