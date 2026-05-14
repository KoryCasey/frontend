// ============================================================
// SHADOWSKINGS — TACTICAL COMBAT PANEL
// ============================================================

window.tacticalCombatPanel = {

    raceKey: null,
    raceTroops: [],
    modulesInitialized: false,

    init() {
        console.log("TacticalCombatPanel initialized");

        this.raceKey = GameEngine.state.playerRace;

        if (!this.raceKey) {
            console.error("TacticalCombatPanel: No player race set.");
            return;
        }

        if (!window.RaceTroopGenerator || !RaceTroopGenerator.generated) {
            console.error("TacticalCombatPanel: RaceTroopGenerator not initialized.");
            return;
        }

        const generated = RaceTroopGenerator.generated;
        const allTemplates = [];

        const raceData = generated[this.raceKey];
        if (raceData) allTemplates.push(...Object.values(raceData));

        const thiefData = generated["thief"];
        if (thiefData) allTemplates.push(...Object.values(thiefData));

        const saboteurData = generated["saboteur"];
        if (saboteurData) allTemplates.push(...Object.values(saboteurData));

        this.raceTroops = allTemplates;

        if (!Array.isArray(GameEngine.state.army)) GameEngine.state.army = [];
        if (!Array.isArray(GameEngine.state.marches)) GameEngine.state.marches = [];

        this.initTabs();
        this.initModules();

        if (window.ArmyMovementEngine?.init) {
            ArmyMovementEngine.init();
        }
    },

    // ============================================================
    // TABS
    // ============================================================
    initTabs() {
        const tabs = [
            { btn: "tac-tab-troops", content: "tac-tab-content-troops" },
            { btn: "tac-tab-training", content: "tac-tab-content-training" },
            { btn: "tac-tab-operations", content: "tac-tab-content-operations" }
            // Reports tab removed
        ];

        tabs.forEach(t => {
            const btn = document.getElementById(t.btn);
            const content = document.getElementById(t.content);

            if (!btn || !content) return;

            btn.addEventListener("click", () => {
                try {
                    document.querySelectorAll(".tactical-tab").forEach(el => el.classList.remove("active"));
                    document.querySelectorAll(".tactical-tab-content").forEach(el => el.classList.remove("active"));

                    btn.classList.add("active");
                    content.classList.add("active");

                    if (t.btn === "tac-tab-troops") {
                        TroopsModule?.refresh?.(this.raceTroops);
                    }
                    if (t.btn === "tac-tab-training") {
                        TrainingModule?.refresh?.(this.raceTroops);
                    }
                    if (t.btn === "tac-tab-operations") {
                        OperationsModule?.refresh?.();
                    }

                } catch (e) {
                    console.warn("[TacticalCombatPanel] Tab error:", e);
                }
            });
        });
    },

    // ============================================================
    // INITIAL MODULE BINDING
    // ============================================================
    initModules() {
        if (this.modulesInitialized) return;

        TroopsModule?.init?.(this.raceTroops);
        TrainingModule?.init?.(this.raceTroops);

        const opsTroopList = document.getElementById("tac-ops-troop-list");
        const opsAssignment = document.getElementById("tac-ops-assignment");

        OperationsModule?.init?.({
            troopListEl: opsTroopList,
            assignmentEl: opsAssignment
        });

        // ReportsModule removed

        this.modulesInitialized = true;
    },

    // ============================================================
    // PANEL OPEN — DOM READY FIX
    // ============================================================
    onOpen(selection) {
        setTimeout(() => {
            this._onOpenReady(selection);
        }, 0);
    },

    // ============================================================
    // REAL onOpen LOGIC
    // ============================================================
    _onOpenReady(selection) {

        if (selection && OperationsModule?.setTargetFromMap) {
            OperationsModule.setTargetFromMap(selection);
        }

        const troopsGrid = document.getElementById("tac-troops-grid");
        TroopsModule?.init?.(this.raceTroops, troopsGrid);

        const trainingList = document.getElementById("tac-training-list");
        const trainingDetails = document.getElementById("tac-training-details");
        TrainingModule?.init?.(this.raceTroops, {
            listEl: trainingList,
            detailsEl: trainingDetails
        });

        const opsTroopList = document.getElementById("tac-ops-troop-list");
        const opsAssignment = document.getElementById("tac-ops-assignment");
        OperationsModule?.init?.({
            troopListEl: opsTroopList,
            assignmentEl: opsAssignment
        });

        // ReportsModule removed
    }
};
