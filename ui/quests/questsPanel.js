/* ============================================================
   SHADOWSKINGS — QUESTS PANEL (FINAL PARTY-COMBAT VERSION)
   ============================================================ */

console.log("[questsPanel] FILE LOADED");

window.questsPanel = {

    panelId: "questsPanel",

    // --------------------------------------------------------
    // INIT — runs when questsPanel.html is injected
    // --------------------------------------------------------
    init() {
        console.log("[questsPanel] init() fired");

        this.heroListEl = document.getElementById("quests-hero-list");
        this.questListEl = document.getElementById("quests-list");

        if (!this.heroListEl || !this.questListEl) {
            console.error("[questsPanel] ERROR: Missing HTML elements");
            return;
        }

        // CLOSE BUTTON
        const closeBtn = document.getElementById("quests-close-btn");
        if (closeBtn) {
            closeBtn.onclick = () => {
                PanelManager.show("thronePanel"); // change if your main panel id differs
            };
        }

        this.renderHeroes();
        this.renderQuests();
    },

    // --------------------------------------------------------
    // ON OPEN — refreshes lists when panel is reopened
    // --------------------------------------------------------
    onOpen() {
        console.log("[questsPanel] onOpen() fired");
        this.renderHeroes();
        this.renderQuests();
    },

    // --------------------------------------------------------
    // RENDER HEROES
    // --------------------------------------------------------
    renderHeroes() {
        console.log("[questsPanel] Rendering heroes...");

        // HeroesDashboardEngine.heroes is the correct source
        const heroes = HeroesDashboardEngine.heroes || [];

        this.heroListEl.innerHTML = "";

        heroes.forEach(hero => {
            const div = document.createElement("div");
            div.className = "quest-hero-entry";
            div.dataset.heroId = hero.id;
            div.textContent = hero.name;

            div.addEventListener("click", () => {
                div.classList.toggle("selected");
            });

            this.heroListEl.appendChild(div);
        });
    },

    // --------------------------------------------------------
    // RENDER QUESTS
    // --------------------------------------------------------
    renderQuests() {
        console.log("[questsPanel] Rendering quests...");

        const quests = (window.QuestData?.quests) || [];

        console.log("[questsPanel] Loaded quests:", quests);

        this.questListEl.innerHTML = "";

        quests.forEach(q => {
            const div = document.createElement("div");
            div.className = "quest-entry";
            div.dataset.questId = q.id;
            div.textContent = q.name;

            div.addEventListener("click", () => this.startQuest(q));

            this.questListEl.appendChild(div);
        });
    },

    // --------------------------------------------------------
    // START QUEST → OPEN COMBAT PANEL
    // --------------------------------------------------------
    startQuest(quest) {
        console.log("[questsPanel] startQuest:", quest);

        const selectedHeroes = [...document.querySelectorAll(".quest-hero-entry.selected")]
            .map(el => el.dataset.heroId);

        if (selectedHeroes.length === 0) {
            console.warn("[questsPanel] No heroes selected");
            return;
        }

        // Build hero combat snapshots
        const heroSnapshots = selectedHeroes.map(id => {
            const hero = HeroesDashboardEngine.getHero(id);
            return HeroCombatAdapter.buildRPG(hero);
        });

        // Build enemy list depending on quest type
        let enemies = [];

        // Single enemy quest (enemyId)
        if (quest.enemyId) {
            enemies.push(EnemyDatabase.build(quest.enemyId));
        }

        // Multi-enemy quest (enemies array)
        if (Array.isArray(quest.enemies)) {
            enemies = quest.enemies.map(eId => EnemyDatabase.build(eId));
        }

        // Timer quests (time > 0) do NOT launch combat
        if (quest.time > 0) {
            console.log("[questsPanel] Timer quest started:", quest);
            this.startTimerQuest(quest);
            return;
        }

        // Combat payload
        const payload = {
            quest,
            heroes: heroSnapshots,
            enemies
        };

        console.log("[questsPanel] Opening combatPanel with payload:", payload);

        PanelManager.open("combatPanel", payload);
    },

    // --------------------------------------------------------
    // TIMER QUEST HANDLER
    // --------------------------------------------------------
    startTimerQuest(quest) {
        const timerEl = document.getElementById("quest-timer");
        const logEl = document.getElementById("quest-log");

        let timeLeft = quest.time;

        logEl.innerHTML += `<div>Quest started: ${quest.name}</div>`;

        const interval = setInterval(() => {
            timeLeft--;
            timerEl.textContent = `Time Remaining: ${timeLeft}`;

            if (timeLeft <= 0) {
                clearInterval(interval);
                logEl.innerHTML += `<div class="quest-complete">Quest Complete! +${quest.rewards.gold} gold</div>`;
            }
        }, 1000);
    }
};

// ============================================================
// REGISTER PANEL
// ============================================================
if (window.PanelManager?.registerPanel) {
    PanelManager.registerPanel("questsPanel", window.questsPanel);
    console.log("[questsPanel] REGISTERED with PanelManager");
} else {
    console.error("[questsPanel] PanelManager not ready — registration FAILED");
}
