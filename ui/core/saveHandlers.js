// ============================================================
// SHADOWSKINGS — SAVE HANDLERS
// Bridges EventBus save events to /save endpoint
// ============================================================

(function () {
    if (typeof EventBus === "undefined") {
        console.warn("SaveHandlers: EventBus not found.");
        return;
    }

    async function postSave(path, dataObject) {
        try {
            const payload = {
                path: path,
                data: JSON.stringify(dataObject) // minified JSON string
            };

            const res = await fetch("/save", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json; charset=utf-8"
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                console.error("SaveHandlers: save failed for", path, res.status);
            }
        } catch (e) {
            console.error("SaveHandlers: error saving", path, e);
        }
    }

    // Diplomacy persistence
    EventBus.on("saveDiplomacyData", (data) => {
        postSave("data/factions/diplomacy/diplomacy.json", data);
    });

    // Player persistence (available for future use)
    EventBus.on("savePlayerData", (data) => {
        postSave("data/player/player.json", data);
    });

    window.SaveHandlers = {
        postSave
    };
})();
