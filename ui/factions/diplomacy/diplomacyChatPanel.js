// ============================================================
// SHADOWSKINGS — DIPLOMACY CHAT PANEL (FINAL FIXED VERSION)
// ============================================================

(function () {
    const STANCES = ["ally", "neutral", "enemy"];

    let diplomacyData = null;
    let houses = [];
    let currentHouseId = null;

    let panelEl = null;
    let targetSelectEl = null;
    let stanceButtonsContainerEl = null;
    let chatLogEl = null;
    let chatInputEl = null;
    let chatSendBtnEl = null;
    let statusEl = null;

    let initialized = false;

    // ------------------------------------------------------------
    // INIT (runs ONCE)
    // ------------------------------------------------------------
    async function init() {
        if (initialized) return;
        initialized = true;

        cacheElements();
        if (!panelEl) return;

        await loadHhouses();
        await loadDiplomacy();

        buildTargetSelect();
        buildStanceButtons();
        bindEvents();

        if (houses.length > 0) {
            setCurrentHouse(houses[0].id);
        }
    }

    // ------------------------------------------------------------
    // onShow (runs every time panel is shown)
    // ------------------------------------------------------------
    function onShow() {
        if (!initialized) return;

        buildTargetSelect();
        buildStanceButtons();
        updateStanceButtons();
        updateStatusText();
    }

    // ------------------------------------------------------------
    // ELEMENT CACHE
    // ------------------------------------------------------------
    function cacheElements() {
        panelEl = document.getElementById("diplomacy-chat-panel");
        if (!panelEl) return;

        targetSelectEl = document.getElementById("diplomacy-target-select");
        stanceButtonsContainerEl = document.getElementById("diplomacy-stance-buttons");
        chatLogEl = document.getElementById("diplomacy-chat-log");
        chatInputEl = document.getElementById("diplomacy-chat-input");
        chatSendBtnEl = document.getElementById("diplomacy-chat-send");
        statusEl = document.getElementById("diplomacy-chat-status");
    }

    // ------------------------------------------------------------
    // DATA LOADING
    // ------------------------------------------------------------
    async function loadJSON(path) {
        try {
            const res = await fetch(path);
            if (!res.ok) return null;
            return await res.json();
        } catch {
            return null;
        }
    }

    async function loadHhouses() {
        const raw = await loadJSON("data/factions/houses.json");
        if (!raw) {
            houses = [];
            return;
        }

        if (Array.isArray(raw.houses)) {
            houses = raw.houses.map(h => ({ id: h.id, name: h.name }));
        } else if (Array.isArray(raw)) {
            houses = raw.map(h => ({ id: h.id, name: h.name }));
        } else {
            houses = Object.values(raw).map(h => ({ id: h.id, name: h.name }));
        }

        houses = houses.filter(h => h.id && h.name);
        houses.sort((a, b) => a.localeCompare(b.id));
    }

    async function loadDiplomacy() {
        const raw = await loadJSON("data/factions/diplomacy/diplomacy.json");

        if (!raw || !raw.relations) {
            diplomacyData = createDefaultDiplomacy();
            saveDiplomacy();
            return;
        }

        diplomacyData = normalizeDiplomacy(raw);
    }

    function createDefaultDiplomacy() {
        const relations = {};

        houses
            .map(h => h.id)
            .sort((a, b) => a.localeCompare(b))
            .forEach(id => {
                relations[id] = {
                    stance: "neutral",
                    lastChanged: new Date().toISOString(),
                    treaties: []
                };
            });

        return { relations };
    }

    function normalizeDiplomacy(raw) {
        const relations = {};
        const existing = raw.relations || {};

        houses
            .map(h => h.id)
            .sort((a, b) => a.localeCompare(b))
            .forEach(id => {
                const entry = existing[id] || {};
                relations[id] = {
                    stance: STANCES.includes(entry.stance) ? entry.stance : "neutral",
                    lastChanged: entry.lastChanged || new Date().toISOString(),
                    treaties: Array.isArray(entry.treaties) ? entry.treaties : []
                };
            });

        return { relations };
    }

    function saveDiplomacy() {
        const sorted = {};
        Object.keys(diplomacyData.relations)
            .sort((a, b) => a.localeCompare(b))
            .forEach(k => sorted[k] = diplomacyData.relations[k]);

        diplomacyData = { relations: sorted };

        EventBus.emit("saveDiplomacyData", diplomacyData);
    }

    // ------------------------------------------------------------
    // UI BUILDERS
    // ------------------------------------------------------------
    function buildTargetSelect() {
        if (!targetSelectEl) return;

        targetSelectEl.innerHTML = "";

        houses.forEach(h => {
            const opt = document.createElement("option");
            opt.value = h.id;
            opt.textContent = h.name;
            targetSelectEl.appendChild(opt);
        });

        if (currentHouseId) {
            targetSelectEl.value = currentHouseId;
        }
    }

    function buildStanceButtons() {
        if (!stanceButtonsContainerEl) return;

        stanceButtonsContainerEl.innerHTML = "";

        const config = [
            { id: "ally", label: "Ally" },
            { id: "neutral", label: "Neutral" },
            { id: "enemy", label: "Enemy" }
        ];

        config.forEach(cfg => {
            const btn = document.createElement("button");
            btn.className = "stance-btn";
            btn.dataset.stance = cfg.id;
            btn.textContent = cfg.label;
            stanceButtonsContainerEl.appendChild(btn);
        });
    }

    // ------------------------------------------------------------
    // EVENTS
    // ------------------------------------------------------------
    function bindEvents() {
        if (targetSelectEl) {
            targetSelectEl.addEventListener("change", () => {
                setCurrentHouse(targetSelectEl.value);
            });
        }

        if (stanceButtonsContainerEl) {
            stanceButtonsContainerEl.addEventListener("click", (e) => {
                const btn = e.target.closest(".stance-btn");
                if (!btn) return;
                setStanceForCurrentHouse(btn.dataset.stance);
            });
        }

        if (chatSendBtnEl) {
            chatSendBtnEl.addEventListener("click", sendPlayerMessage);
        }

        if (chatInputEl) {
            chatInputEl.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    sendPlayerMessage();
                }
            });
        }
    }

    function setCurrentHouse(houseId) {
        currentHouseId = houseId;
        updateStanceButtons();
        updateStatusText();
    }

    function setStanceForCurrentHouse(stance) {
        if (!currentHouseId) return;

        const rel = diplomacyData.relations[currentHouseId];
        rel.stance = stance;
        rel.lastChanged = new Date().toISOString();

        saveDiplomacy();
        updateStanceButtons();
        updateStatusText();
        appendMarshalReplyForStanceChange(stance);
    }

    function updateStanceButtons() {
        if (!stanceButtonsContainerEl || !currentHouseId) return;

        const rel = diplomacyData.relations[currentHouseId];
        const stance = rel.stance;

        stanceButtonsContainerEl.querySelectorAll(".stance-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.stance === stance);
        });
    }

    function updateStatusText() {
        if (!statusEl || !currentHouseId) return;

        const house = houses.find(h => h.id === currentHouseId);
        const rel = diplomacyData.relations[currentHouseId];

        const stanceLabel =
            rel.stance === "ally" ? "Ally" :
            rel.stance === "enemy" ? "Enemy" :
            "Neutral";

        statusEl.textContent = `Stance with ${house.name}: ${stanceLabel}`;
    }

    // ------------------------------------------------------------
    // CHAT
    // ------------------------------------------------------------
    function appendMessage(sender, text) {
        if (!chatLogEl) return;

        const wrap = document.createElement("div");
        wrap.className = "diplomacy-chat-message";

        const s = document.createElement("div");
        s.className = "sender";
        s.textContent = sender;

        const t = document.createElement("div");
        t.className = "text";
        t.textContent = text;

        wrap.appendChild(s);
        wrap.appendChild(t);

        chatLogEl.appendChild(wrap);
        chatLogEl.scrollTop = chatLogEl.scrollHeight;
    }

    function sendPlayerMessage() {
        const text = chatInputEl.value.trim();
        if (!text) return;

        const playerName = GameEngine?.state?.player?.name || "You";
        appendMessage(playerName, text);

        chatInputEl.value = "";
        appendMarshalReplyForMessage();
    }

    function appendMarshalReplyForStanceChange(stance) {
        const house = houses.find(h => h.id === currentHouseId);
        const prefix = `Marshal of ${house.name}: `;

        let pool = [];

        if (stance === "ally") {
            pool = [
                "Your pledge is noted. Our banners will not forget this alliance.",
                "We welcome this bond. May our enemies tremble.",
                "Your friendship strengthens our resolve. We stand with you."
            ];
        } else if (stance === "enemy") {
            pool = [
                "So be it. We will meet you on the field, not at the table.",
                "Your hostility is returned in full. Do not expect mercy.",
                "Then we are agreed—only steel and shadow will speak between us."
            ];
        } else {
            pool = [
                "We acknowledge your position. Our watch remains steady.",
                "Very well. We will observe your actions with care.",
                "Your stance is understood. We remain vigilant."
            ];
        }

        appendMessage(prefix, `"${pool[Math.floor(Math.random() * pool.length)]}"`);
    }

    function appendMarshalReplyForMessage() {
        const house = houses.find(h => h.id === currentHouseId);
        const prefix = `Marshal of ${house.name}: `;

        const stance = diplomacyData.relations[currentHouseId].stance;

        let pool = [];

        if (stance === "ally") {
            pool = [
                "Your message is welcome. We will coordinate our efforts.",
                "We hear you, ally. Our scribes will act on this at once.",
                "Your words carry weight with us. We will respond in kind."
            ];
        } else if (stance === "enemy") {
            pool = [
                "Your words reach us, but they do not soften our blades.",
                "We have heard enough from your kind. Prepare your defenses.",
                "Your message is received. Do not mistake that for goodwill."
            ];
        } else {
            pool = [
                "Your message has been received. We will consider it.",
                "We acknowledge your words. Our council will review them.",
                "Your intentions are noted. Time will reveal their worth."
            ];
        }

        appendMessage(prefix, `"${pool[Math.floor(Math.random() * pool.length)]}"`);
    }

    // ------------------------------------------------------------
    // EXPORT + REGISTRATION (FINAL FIX)
    // ------------------------------------------------------------
    const DiplomacyChatPanel = { init, onShow };
    PanelManager.registerPanel("diplomacyChatPanel", DiplomacyChatPanel);

})();
