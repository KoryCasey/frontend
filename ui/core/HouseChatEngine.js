// E:\Shadowskings_1.0\ui\core\HouseChatEngine.js

console.log("[HouseChatEngine] Loaded");

const HouseChatEngine = (function () {

    const chat = {
        house: [],      // full house chat
        officer: []     // officer-only chat
    };

    function addMessage(channel, playerName, message) {
        const entry = {
            player: playerName,
            message: message,
            time: new Date().toLocaleTimeString()
        };

        if (channel === "house") {
            chat.house.push(entry);
        } else if (channel === "officer") {
            chat.officer.push(entry);
        }

        console.log(`[HouseChatEngine] (${channel}) ${playerName}: ${message}`);
    }

    function getMessages(channel) {
        if (channel === "house") return chat.house;
        if (channel === "officer") return chat.officer;
        return [];
    }

    return {
        addMessage,
        getMessages
    };

})();
