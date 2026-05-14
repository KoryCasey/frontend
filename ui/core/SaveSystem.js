// ============================================================
// SHADOWSKINGS — MMO SAVE SYSTEM (BACKEND VERSION)
// Syncs GameEngine.state.player with backend /player/update
// ============================================================

console.log("[SaveSystem] Loaded");

const SaveSystem = {

    ready: false,
    data: {},

    // ------------------------------------------------------------
    // INITIALIZE — Bind to GameEngine.state.player
    // ------------------------------------------------------------
    async init(playerObj = null) {
        const player = playerObj || window.GameEngine?.state?.player;

        if (player) {
            this.data = player;
            console.log("[SaveSystem] Bound to GameEngine.state.player:", this.data);
        } else {
            console.warn("[SaveSystem] No player found — using empty object");
            this.data = {};
        }

        this.ready = true;
        console.log("[SaveSystem] Ready");
    },

    // ------------------------------------------------------------
    // SAVE TO BACKEND (HTTPS + TOKEN + CORRECT ROUTE)
    // ------------------------------------------------------------
    async save() {
        if (!this.ready) {
            console.warn("[SaveSystem] save() called before ready");
            return;
        }

        const token = localStorage.getItem("sk_token");
        if (!token) {
            console.error("[SaveSystem] No token — cannot save.");
            return;
        }

        try {
            const res = await fetch("https://api.shadowskings.com/player/update", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    characterId: this.data._id,
                    data: this.data
                })
            });

            if (!res.ok) {
                console.error("[SaveSystem] Backend save failed:", res.status);
            } else {
                console.log("[SaveSystem] Player saved to backend");
            }

        } catch (err) {
            console.error("[SaveSystem] ERROR saving to backend:", err);
        }
    },

    // ------------------------------------------------------------
    // CLEAN SAVE ENTRY POINT
    // ------------------------------------------------------------
    savePlayer() {
        this.save();
    },

    // ------------------------------------------------------------
    // LOCALSTORAGE LOAD
    // ------------------------------------------------------------
    load(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            console.error("[SaveSystem] ERROR in load():", err);
            return null;
        }
    },

    // ------------------------------------------------------------
    // LOCALSTORAGE STORE
    // ------------------------------------------------------------
    store(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            console.log("[SaveSystem] Stored:", key);
        } catch (err) {
            console.error("[SaveSystem] ERROR in store():", err);
        }
    },

    // ------------------------------------------------------------
    // OPTIONAL — LOAD ALL PLAYER DATA FROM LOCALSTORAGE
    // ------------------------------------------------------------
    loadLocal() {
        try {
            const raw = localStorage.getItem("ShadowskingsPlayerData");
            if (raw) {
                this.data = JSON.parse(raw);
                console.log("[SaveSystem] Loaded from localStorage");
            }
        } catch (err) {
            console.error("[SaveSystem] ERROR loading local:", err);
        }
    }
};

window.SaveSystem = SaveSystem;
