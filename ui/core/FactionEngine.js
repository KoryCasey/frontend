// E:\Shadowskings_1.0\ui\core\FactionEngine.js
console.log("[FactionEngine] Loaded");

(function () {

    const FactionEngine = {

        factions: [],
        diplomacy: [],
        loaded: false,

        // ============================================================
        // INIT
        // ============================================================
        async init() {
            if (this.loaded) return;

            console.log("[FactionEngine] Initializing...");

            try {
                // Load factions
                const fRes = await fetch("data/factions/factions.json");
                const fJson = await fRes.json();
                this.factions = fJson?.factions || [];

                // Load diplomacy (optional)
                try {
                    const dRes = await fetch("data/factions/diplomacy/factionDiplomacy.json");
                    const dJson = await dRes.json();
                    this.diplomacy = dJson?.diplomacy || [];
                } catch (e) {
                    console.warn("[FactionEngine] No factionDiplomacy.json found (optional)");
                }

                console.log("[FactionEngine] Factions loaded:", this.factions.length);
                console.log("[FactionEngine] Diplomacy entries:", this.diplomacy.length);

                this.loaded = true;

            } catch (err) {
                console.error("[FactionEngine] Failed to initialize:", err);
            }

            console.log("[FactionEngine] Initialization complete");
        },

        // ============================================================
        // BASIC GETTERS
        // ============================================================
        getPlayerName() {
            return GameEngine?.state?.player?.name || null;
        },

        getFaction(id) {
            return this.factions.find(f => f.id === id) || null;
        },

        getFactionById(id) {
            return this.getFaction(id);
        },

        getFactionForPlayer(playerName) {
            if (!playerName) return null;

            return this.factions.find(f =>
                f.general === playerName ||
                (Array.isArray(f.officers) && f.officers.includes(playerName)) ||
                (Array.isArray(f.members) && f.members.includes(playerName))
            ) || null;
        },

        getDiplomacy() {
            return this.diplomacy || [];
        },

        // ============================================================
        // ROLE CHECKS
        // ============================================================
        getRole(faction, playerName) {
            if (!faction || !playerName) return null;
            if (faction.general === playerName) return "general";
            if (faction.officers?.includes(playerName)) return "officer";
            if (faction.members?.includes(playerName)) return "member";
            return null;
        },

        canPromote(faction, actor, target) {
            const a = this.getRole(faction, actor);
            const t = this.getRole(faction, target);

            if (!a || !t) return false;

            if (a === "general") return t === "member" || t === "officer";
            if (a === "officer") return t === "member";

            return false;
        },

        canDemote(faction, actor, target) {
            const a = this.getRole(faction, actor);
            const t = this.getRole(faction, target);

            if (!a || !t) return false;

            if (a === "general" && t === "officer") return true;

            return false;
        },

        canKick(faction, actor, target) {
            const a = this.getRole(faction, actor);
            const t = this.getRole(faction, target);

            if (!a || !t) return false;

            if (a === "general") return t === "officer" || t === "member";
            if (a === "officer") return t === "member";

            return false;
        },

        canInvite(faction, actor) {
            const a = this.getRole(faction, actor);
            return a === "general" || a === "officer";
        },

        // ============================================================
        // HARD LIMITS
        // ============================================================
        isFull(faction) {
            const officers = faction.officers?.length || 0;
            const members = faction.members?.length || 0;

            return officers >= 4 && members >= 15;
        },

        // ============================================================
        // SAVE (uses existing /save backend)
        // ============================================================
        async save() {
            try {
                // Save factions.json
                await fetch("/save", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        path: "data/factions/factions.json",
                        data: JSON.stringify({ factions: this.factions }, null, 2)
                    })
                });

                // Save diplomacy file
                await fetch("/save", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        path: "data/factions/diplomacy/factionDiplomacy.json",
                        data: JSON.stringify({ diplomacy: this.diplomacy }, null, 2)
                    })
                });

                console.log("[FactionEngine] Saved factions + diplomacy");

            } catch (err) {
                console.error("[FactionEngine] Save failed:", err);
            }
        },

        // ============================================================
        // CREATE FACTION (restored)
        // ============================================================
        async createFaction(name, motto, description, houseId = null) {

            const playerName = this.getPlayerName();
            if (!playerName) {
                console.error("[FactionEngine] Cannot create faction — no player loaded.");
                return false;
            }

            // Prevent creating a faction if already in one
            const existing = this.getFactionForPlayer(playerName);
            if (existing) {
                console.warn("[FactionEngine] Player already in a faction.");
                return false;
            }

            // Generate unique faction ID
            const id = "faction_" + Date.now();

            const newFaction = {
                id: id,
                name: name || "New Faction",
                motto: motto || "",
                description: description || "",
                houseId: houseId || null,

                general: playerName,
                officers: [],
                members: [],
                invites: [],

                createdAt: Date.now()
            };

            // Add to faction list
            this.factions.push(newFaction);

            // Update player state
            if (GameEngine?.state?.player) {
                GameEngine.state.player.factionId = id;
            }

            await this.save();

            console.log("[FactionEngine] Faction created:", id);
            return newFaction;
        },

        // ============================================================
        // PROMOTE
        // ============================================================
        async promoteMember(factionId, actor, target) {
            const f = this.getFaction(factionId);
            if (!f) return false;
            if (!this.canPromote(f, actor, target)) return false;

            const role = this.getRole(f, target);

            // Member → Officer
            if (role === "member") {
                if (f.officers.length >= 4) return false;

                f.members = f.members.filter(m => m !== target);
                f.officers.push(target);
            }

            // Officer → General (leadership transfer)
            else if (role === "officer" && this.getRole(f, actor) === "general") {
                f.officers = f.officers.filter(o => o !== target);
                f.officers.push(actor);
                f.general = target;
            }

            await this.save();
            return true;
        },

        // ============================================================
        // DEMOTE
        // ============================================================
        async demoteMember(factionId, actor, target) {
            const f = this.getFaction(factionId);
            if (!f) return false;
            if (!this.canDemote(f, actor, target)) return false;

            f.officers = f.officers.filter(o => o !== target);

            if (f.members.length < 15) {
                f.members.push(target);
            }

            await this.save();
            return true;
        },

        // ============================================================
        // KICK
        // ============================================================
        async kickMember(factionId, actor, target) {
            const f = this.getFaction(factionId);
            if (!f) return false;
            if (!this.canKick(f, actor, target)) return false;

            f.officers = f.officers.filter(o => o !== target);
            f.members = f.members.filter(m => m !== target);

            await this.save();
            return true;
        },

        // ============================================================
        // INVITE
        // ============================================================
        async invitePlayer(factionId, actor, target) {
            const f = this.getFaction(factionId);
            if (!f) return false;
            if (!this.canInvite(f, actor)) return false;
            if (!target) return false;

            if (!f.invites) f.invites = [];
            if (f.invites.includes(target)) return false;

            f.invites.push(target);

            await this.save();
            return true;
        },

        // ============================================================
        // ACCEPT INVITE
        // ============================================================
        async acceptInvite(factionId, playerName) {
            const f = this.getFaction(factionId);
            if (!f) return false;

            if (!f.invites?.includes(playerName)) return false;
            if (this.isFull(f)) return false;

            f.invites = f.invites.filter(i => i !== playerName);

            if (f.members.length < 15) {
                f.members.push(playerName);
            }

            await this.save();
            return true;
        },

        // ============================================================
        // DECLINE INVITE
        // ============================================================
        async declineInvite(factionId, playerName) {
            const f = this.getFaction(factionId);
            if (!f) return false;

            f.invites = f.invites.filter(i => i !== playerName);

            await this.save();
            return true;
        },

        // ============================================================
        // LEAVE FACTION
        // ============================================================
        async leaveFaction(factionId, playerName) {
            const f = this.getFaction(factionId);
            if (!f) return false;

            const role = this.getRole(f, playerName);

            if (role === "general") {
                console.warn("[FactionEngine] General cannot leave without disbanding or transferring.");
                return false;
            }

            f.officers = f.officers.filter(o => o !== playerName);
            f.members = f.members.filter(m => m !== playerName);

            await this.save();
            return true;
        },

        // ============================================================
        // DISBAND FACTION
        // ============================================================
        async disbandFaction(factionId, actor) {
            const f = this.getFaction(factionId);
            if (!f) return false;

            if (f.general !== actor) return false;

            this.factions = this.factions.filter(x => x.id !== factionId);

            await this.save();
            return true;
        }
    };

    window.FactionEngine = FactionEngine;

})();
