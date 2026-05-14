// E:\Shadowskings_1.0\ui\core\ElectionEngine.js

console.log("[ElectionEngine] Loaded");

const ElectionEngine = (function () {

    // General election at faction level:
    // - Only officers vote
    // - Vote is for a candidate (playerId)
    // - Majority wins
    // - Votes can be changed anytime

    const generalElectionState = {
        factionId: null,
        votes: {
            // officerId: candidateId
        }
    };

    function initGeneralElection(factionId) {
        generalElectionState.factionId = factionId;
        generalElectionState.votes = {};
    }

    function castGeneralVote(officerId, candidateId) {
        generalElectionState.votes[officerId] = candidateId;
        console.log("[ElectionEngine] Officer", officerId, "voted for", candidateId);
    }

    function getGeneralVotes() {
        return generalElectionState.votes;
    }

    function calculateGeneralWinner() {
        const votes = generalElectionState.votes;
        const tally = {};

        Object.values(votes).forEach(candidateId => {
            if (!candidateId) return;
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

        return {
            winnerId,
            maxVotes,
            tally
        };
    }

    return {
        initGeneralElection,
        castGeneralVote,
        getGeneralVotes,
        calculateGeneralWinner
    };

})();
