// E:\Shadowskings_1.0\ui\core\WarlordEngine.js

console.log("[WarlordEngine] Loaded");

const WarlordEngine = (function () {

    // Stronghold-style Warlord system:
    // - Up to 30 Houses
    // - Each House Marshal votes
    // - Majority = floor(houses/2) + 1

    const worldState = {
        warlord: null,
        marshals: [], // list of marshal IDs
        votes: {}     // marshalId: candidateId
    };

    // ============================================================
    // LOAD / RELOAD
    // ============================================================
    function loadMarshals(list) {
        worldState.marshals = Array.isArray(list) ? list : [];
        console.log("[WarlordEngine] Loaded marshals:", worldState.marshals.length);

        EventBus.emit("warlordUpdated", worldState);
        EventBus.emit("playerUpdated");
    }

    async function reload() {
        console.log("[WarlordEngine] Reload (stub)");
        EventBus.emit("warlordUpdated", worldState);
        EventBus.emit("playerUpdated");
    }

    // ============================================================
    // GETTERS
    // ============================================================
    function getMarshals() {
        return worldState.marshals;
    }

    function getWarlord() {
        return worldState.warlord;
    }

    function getVotes() {
        return worldState.votes;
    }

    // ============================================================
    // VOTING
    // ============================================================
    function castVote(marshalId, candidateId) {
        worldState.votes[marshalId] = candidateId;
        console.log(`[WarlordEngine] Marshal ${marshalId} voted for ${candidateId}`);

        EventBus.emit("warlordVote", { marshalId, candidateId });
        EventBus.emit("warlordUpdated", worldState);
        EventBus.emit("playerUpdated");
    }

    function calculateWinner() {
        const votes = worldState.votes;
        const tally = {};

        Object.values(votes).forEach(candidateId => {
            tally[candidateId] = (tally[candidateId] || 0) + 1;
        });

        let winnerId = null;
        let maxVotes = 0;

        Object.keys(tally).forEach(candidateId => {
            if (tally[candidateId] > maxVotes) {
                maxVotes = tally[candidateId];
                winnerId = candidateId;
            }
        });

        const required = Math.floor(worldState.marshals.length / 2) + 1;

        return {
            winnerId,
            maxVotes,
            tally,
            required
        };
    }

    function setWarlord(marshalId) {
        worldState.warlord = marshalId;
        console.log("[WarlordEngine] New Warlord:", marshalId);

        EventBus.emit("warlordElected", marshalId);
        EventBus.emit("warlordUpdated", worldState);
        EventBus.emit("playerUpdated");
    }

    return {
        loadMarshals,
        reload,
        getMarshals,
        getWarlord,
        getVotes,
        castVote,
        calculateWinner,
        setWarlord
    };

})();

window.WarlordEngine = WarlordEngine;
