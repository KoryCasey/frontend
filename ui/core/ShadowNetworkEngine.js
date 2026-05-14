console.log("[ShadowNetworkEngine] Loaded");

const ShadowNetworkEngine = (function () {

    let state = null;

    // ============================================================
    // INTERNAL STORAGE
    // ============================================================
    function ensureState() {
        if (!GameEngine.state.shadowNetworks) {
            GameEngine.state.shadowNetworks = {};
        }
        state = GameEngine.state.shadowNetworks;
    }

    function getPlayerNameInternal() {
        return GameEngine.state.player?.name || "Unknown";
    }

    function getOrCreateNetworkFor(playerName) {
        ensureState();
        const id = `${playerName}_shadow_network`;

        if (!state[id]) {
            state[id] = {
                id,
                spymaster: playerName,
                name: "Shadow Network",
                motto: "",
                description: "",
                createdAt: Date.now(),
                influence: 0,
                risk: 0,
                agents: [],
                invites: [],
                messages: [],
                logistics: [],
                operations: []
            };

            EventBus.emit("shadowNetworkUpdated", state[id]);
            EventBus.emit("playerUpdated");
        }

        return state[id];
    }

    function findNetworkById(id) {
        ensureState();
        return state[id] || null;
    }

    function isSpymaster(network, playerName) {
        return network && network.spymaster === playerName;
    }

    function isAgent(network, playerName) {
        if (!network) return false;
        return !!network.agents.find(a => a.name === playerName);
    }

    // ============================================================
    // SAVE
    // ============================================================
    async function save() {
        await GameEngine.saveState?.();
        EventBus.emit("shadowNetworkUpdated", state);
        EventBus.emit("playerUpdated");
    }

    // ============================================================
    // AGENT SKILL SYSTEM
    // ============================================================
    function ensureAgentSkills(agent) {
        if (!agent.skill) {
            agent.skill = {
                infiltration: 30,
                sabotage: 30,
                stealth: 30,
                persuasion: 30
            };
        }
    }

    function modifyLoyalty(agent, amount) {
        agent.loyalty = Math.max(0, Math.min(100, agent.loyalty + amount));
    }

    // ============================================================
    // RISK & INFLUENCE ENGINE
    // ============================================================
    function addInfluence(network, amount) {
        network.influence = Math.max(0, network.influence + amount);
    }

    function addRisk(network, amount) {
        network.risk = Math.max(0, Math.min(100, network.risk + amount));
    }

    // ============================================================
    // OPERATION SUCCESS FORMULA
    // ============================================================
    function calculateSuccessChance(network, agent, type) {
        ensureAgentSkills(agent);

        const skill = agent.skill[type] || 0;

        return (
            skill * 0.6 +
            agent.loyalty * 0.2 +
            network.influence * 0.1 -
            network.risk * 0.1
        );
    }

    // ============================================================
    // OPERATION PROGRESSION
    // ============================================================
    function progressOperation(network, op) {
        if (op.status !== "Active") return;

        const now = Date.now();
        if (now < op.endsAt) return;

        const agent = network.agents.find(a => a.name === op.agent);
        if (!agent) {
            op.status = "Failed";
            EventBus.emit("shadowOperationResolved", op);
            return;
        }

        const chance = calculateSuccessChance(network, agent, op.type);
        const roll = Math.random() * 100;

        if (roll <= chance) {
            op.status = "Success";
            addInfluence(network, op.influenceGain);
            modifyLoyalty(agent, +5);
        } else {
            op.status = "Failed";
            addRisk(network, op.riskGain);
            modifyLoyalty(agent, -10);

            if (network.risk > 60 && Math.random() < 0.25) {
                agent.activity = "Compromised";
            }
        }

        EventBus.emit("shadowOperationResolved", op);
        EventBus.emit("shadowNetworkUpdated", network);
        EventBus.emit("playerUpdated");
    }

    function tickOperations() {
        ensureState();
        for (const id in state) {
            const net = state[id];
            if (!net.operations) continue;

            net.operations.forEach(op => progressOperation(net, op));
        }
    }

    // ============================================================
    // API
    // ============================================================
    return {

        // --------------------------------------------
        // CORE
        // --------------------------------------------
        init: async function () {
            ensureState();
            tickOperations();
            EventBus.emit("shadowNetworkUpdated", state);
            EventBus.emit("playerUpdated");
        },

        getPlayerName: function () {
            return getPlayerNameInternal();
        },

        getNetworkForPlayer: function (playerName) {
            return getOrCreateNetworkFor(playerName);
        },

        getRole: function (network, playerName) {
            if (!network) return "spymaster";
            if (isSpymaster(network, playerName)) return "spymaster";
            if (isAgent(network, playerName)) return "agent";
            return "none";
        },

        // --------------------------------------------
        // INVITES / MEMBERSHIP
        // --------------------------------------------
        invitePlayer: async function (networkId, spymasterName, targetName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;

            if (!net.invites.includes(targetName)) {
                net.invites.push(targetName);
            }

            await save();
        },

        cancelInvite: async function (networkId, spymasterName, targetName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;

            net.invites = net.invites.filter(n => n !== targetName);
            await save();
        },

        acceptInvite: async function (networkId, playerName) {
            const net = findNetworkById(networkId);
            if (!net) return;

            if (!net.invites.includes(playerName)) return;

            net.invites = net.invites.filter(n => n !== playerName);

            if (!net.agents.find(a => a.name === playerName)) {
                net.agents.push({
                    name: playerName,
                    loyalty: 50,
                    activity: "Idle",
                    skill: {
                        infiltration: 30,
                        sabotage: 30,
                        stealth: 30,
                        persuasion: 30
                    }
                });
            }

            await save();
        },

        kickAgent: async function (networkId, spymasterName, targetName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;

            net.agents = net.agents.filter(a => a.name !== targetName);
            await save();
        },

        leaveNetwork: async function (networkId, playerName) {
            const net = findNetworkById(networkId);
            if (!net) return;

            if (isSpymaster(net, playerName)) {
                delete state[networkId];
            } else {
                net.agents = net.agents.filter(a => a.name !== playerName);
            }

            await save();
        },

        disbandNetwork: async function (networkId, spymasterName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;

            delete state[networkId];
            await save();
        },

        // --------------------------------------------
        // MESSAGES
        // --------------------------------------------
        sendMessage: async function (networkId, spymasterName, targetAgentName, body) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;
            if (!isAgent(net, targetAgentName)) return;

            net.messages.push({
                from: spymasterName,
                to: targetAgentName,
                body,
                timestamp: Date.now()
            });

            await save();
        },

        sendMessageToSpymaster: async function (networkId, agentName, body) {
            const net = findNetworkById(networkId);
            if (!net || !isAgent(net, agentName)) return;

            net.messages.push({
                from: agentName,
                to: net.spymaster,
                body,
                timestamp: Date.now()
            });

            await save();
        },

        getMessagesForSpymaster: function (networkId, spymasterName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return [];

            return net.messages.slice().sort((a, b) => a.timestamp - b.timestamp);
        },

        getMessagesForAgent: function (networkId, agentName) {
            const net = findNetworkById(networkId);
            if (!net || !isAgent(net, agentName)) return [];

            return net.messages
                .filter(m => m.to === agentName || m.from === net.spymaster)
                .sort((a, b) => a.timestamp - b.timestamp);
        },

        // --------------------------------------------
        // LOGISTICS
        // --------------------------------------------
        sendLogistics: async function (networkId, spymasterName, targetAgentName, type, amount) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;
            if (!isAgent(net, targetAgentName)) return;

            net.logistics.push({
                from: spymasterName,
                to: targetAgentName,
                type,
                amount,
                timestamp: Date.now()
            });

            const agent = net.agents.find(a => a.name === targetAgentName);
            if (agent) modifyLoyalty(agent, +3);

            addInfluence(net, +1);

            await save();
        },

        getLogisticsForSpymaster: function (networkId, spymasterName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return [];

            return net.logistics.slice().sort((a, b) => a.timestamp - b.timestamp);
        },

        getLogisticsForAgent: function (networkId, agentName) {
            const net = findNetworkById(networkId);
            if (!net || !isAgent(net, agentName)) return [];

            return net.logistics
                .filter(l => l.to === agentName)
                .sort((a, b) => a.timestamp - b.timestamp);
        },

        // --------------------------------------------
        // OPERATIONS — FULL SYSTEM
        // --------------------------------------------
        startOperation: async function (networkId, spymasterName, type, target, agentName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return;

            const agent = net.agents.find(a => a.name === agentName);
            if (!agent) return;

            ensureAgentSkills(agent);

            const duration = 1000 * 60 * 5; // 5 minutes
            const difficulty = 1 + Math.floor(Math.random() * 5);

            const op = {
                id: `${networkId}_${Date.now()}`,
                type,
                target,
                agent: agentName,
                status: "Active",
                createdAt: Date.now(),
                startedAt: Date.now(),
                endsAt: Date.now() + duration,
                difficulty,
                riskGain: difficulty * 2,
                influenceGain: difficulty * 3
            };

            net.operations.push(op);

            agent.activity = "On Operation";

            addRisk(net, difficulty);

            await save();
        },

        getOperationsForSpymaster: function (networkId, spymasterName) {
            const net = findNetworkById(networkId);
            if (!net || !isSpymaster(net, spymasterName)) return [];

            return net.operations.slice().sort((a, b) => a.createdAt - b.createdAt);
        },

        getOperationsForAgent: function (networkId, agentName) {
            const net = findNetworkById(networkId);
            if (!net || !isAgent(net, agentName)) return [];

            return net.operations
                .filter(o => o.agent === agentName)
                .sort((a, b) => a.createdAt - b.createdAt);
        },

        // --------------------------------------------
        // SAVE
        // --------------------------------------------
        save: save
    };

})();

window.ShadowNetworkEngine = ShadowNetworkEngine;
