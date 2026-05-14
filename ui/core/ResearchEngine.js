/* ============================================================
   SHADOWSKINGS — RESEARCH ENGINE (FINAL CLEAN VERSION)
   ============================================================ */

window.ResearchEngine = {

    async loadResearchTree() {
        try {
            const response = await fetch("data/research/researchTree.json");
            const json = await response.json();
            console.log("Research tree loaded:", json);
            return json;
        } catch (err) {
            console.error("Failed to load research tree:", err);
            return { pillars: {} };
        }
    },

    ensureState(player) {
        if (!player.research) {
            player.research = {
                completed: [],
                active: null,
                queue: [],
                modifiers: { speedMult: 1.0 }
            };
        }

        if (!Array.isArray(player.research.completed)) {
            player.research.completed = [];
        }
        if (!player.research.queue) {
            player.research.queue = [];
        }
        if (!player.research.modifiers) {
            player.research.modifiers = { speedMult: 1.0 };
        }
    },

    startResearch(player, nodeId, timeSeconds) {
        this.ensureState(player);

        if (player.research.active) {
            player.research.queue.push({
                id: nodeId,
                baseTimeSeconds: timeSeconds
            });

            console.log("Research queued:", nodeId);

            EventBus.emit("researchUpdated", player.research);
            GameEngine.notifyPlayerUpdated();   // ⭐
            return;
        }

        const speedMult = player.research.modifiers.speedMult || 1.0;
        const adjusted = Math.max(1, Math.floor(timeSeconds * (1 / speedMult)));
        const endsAt = Date.now() + adjusted * 1000;

        player.research.active = {
            id: nodeId,
            startedAt: Date.now(),
            endsAt,
            baseTimeSeconds: timeSeconds,
            adjustedTimeSeconds: adjusted
        };

        console.log("Research started:", nodeId, "Ends:", new Date(endsAt));

        EventBus.emit("researchStarted", player.research.active);
        EventBus.emit("researchUpdated", player.research);
        GameEngine.notifyPlayerUpdated();   // ⭐
    },

    cancelActive(player) {
        if (!player.research || !player.research.active) return;

        const id = player.research.active.id;
        player.research.active = null;

        console.log("Research cancelled:", id);

        EventBus.emit("researchCancelled", id);
        EventBus.emit("researchUpdated", player.research);
        GameEngine.notifyPlayerUpdated();   // ⭐
    },

    updateTick(player, researchTree) {
        if (!player) return;

        this.ensureState(player);

        const active = player.research.active;

        if (!active) {
            if (player.research.queue.length > 0) {
                const next = player.research.queue.shift();
                this.startResearch(player, next.id, next.baseTimeSeconds);
            }
            return;
        }

        const now = Date.now();
        if (now >= active.endsAt) {
            this.completeResearch(player, active.id, researchTree);
        }
    },

    completeResearch(player, nodeId, researchTree) {
        this.ensureState(player);

        if (!player.research.completed.includes(nodeId)) {
            player.research.completed.push(nodeId);
        }

        console.log("Research completed:", nodeId);

        this.applyUnlocks(player, nodeId, researchTree);

        player.research.active = null;

        EventBus.emit("researchCompleted", nodeId);
        EventBus.emit("researchUpdated", player.research);
        GameEngine.notifyPlayerUpdated();   // ⭐

        if (player.research.queue.length > 0) {
            const next = player.research.queue.shift();
            this.startResearch(player, next.id, next.baseTimeSeconds);
        }
    },

    applyUnlocks(player, nodeId, researchTree) {
        if (!researchTree || !researchTree.pillars) return;

        let node = null;

        for (const pillar of Object.values(researchTree.pillars)) {
            if (!pillar.nodes) continue;
            const found = pillar.nodes.find(n => n.id === nodeId);
            if (found) {
                node = found;
                break;
            }
        }

        if (!node) {
            console.warn("Research unlock node not found:", nodeId);
            return;
        }

        EventBus.emit("researchUnlocked", { nodeId, node, player });
    },

    isCompleted(player, nodeId) {
        return player.research?.completed?.includes(nodeId) || false;
    },

    isActive(player, nodeId) {
        return player.research?.active?.id === nodeId;
    }
};

window.ResearchEngine = window.ResearchEngine;
