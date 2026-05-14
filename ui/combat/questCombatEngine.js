/* ============================================================
   SHADOWSKINGS — QUEST COMBAT ENGINE (GLOBAL VERSION)
   ============================================================ */
/*
   Responsible for:
   - Turn-based combat loop
   - Player actions (attack, bash, heavyStrike, heal)
   - Enemy AI actions
   - Cooldowns + power costs
   - Calling UI updates + log entries
   - Determining victory/defeat
*/

window.questCombatEngine = {

    ui: null,
    hero: null,
    enemy: null,
    turnInProgress: false,

    /* ============================================================
       START COMBAT
       ============================================================ */
    start(hero, enemy, ui) {
        this.hero = hero;
        this.enemy = enemy;
        this.ui = ui;

        this.turnInProgress = false;

        ui.log(`A ${enemy.name} appears!`);
        ui.updateUI();
    },

    /* ============================================================
       PLAYER ACTION ENTRY POINT
       ============================================================ */
    playerAction(action) {
        if (this.turnInProgress) return;

        this.turnInProgress = true;

        switch (action) {
            case "attack":
                this.basicAttack();
                break;

            case "bash":
                this.abilityBash();
                break;

            case "heavyStrike":
                this.abilityHeavyStrike();
                break;

            case "heal":
                this.abilityHeal();
                break;

            default:
                this.ui.log("Unknown ability.");
                this.turnInProgress = false;
                return;
        }

        // After player acts, check if enemy is dead
        if (this.enemy.hp <= 0) {
            this.enemy.hp = 0;
            this.ui.updateUI();
            this.ui.log(`${this.enemy.name} is defeated!`);

            // ⭐ FIX: Trigger reward logic instead of just showing text
            this.ui.onVictory();   // <-- THIS IS THE ONLY CHANGE

            return;
        }

        // Enemy takes turn after short delay
        setTimeout(() => {
            this.enemyTurn();
        }, 500);
    },

    /* ============================================================
       BASIC ATTACK
       ============================================================ */
    basicAttack() {
        const dmg = Math.max(1, this.hero.attack - this.enemy.defense);
        this.enemy.hp -= dmg;

        this.ui.log(`${this.hero.name} attacks for ${dmg} damage.`);
        this.ui.updateUI();
    },

    /* ============================================================
       ABILITY: BASH (10 power)
       ============================================================ */
    abilityBash() {
        if (this.hero.power < 10) {
            this.ui.log("Not enough power for Bash.");
            this.turnInProgress = false;
            return;
        }

        this.hero.power -= 10;

        const dmg = Math.max(3, this.hero.attack * 1.5 - this.enemy.defense);
        this.enemy.hp -= dmg;

        this.ui.log(`${this.hero.name} uses Bash for ${dmg} damage!`);
        this.ui.updateUI();
    },

    /* ============================================================
       ABILITY: HEAVY STRIKE (20 power)
       ============================================================ */
    abilityHeavyStrike() {
        if (this.hero.power < 20) {
            this.ui.log("Not enough power for Heavy Strike.");
            this.turnInProgress = false;
            return;
        }

        this.hero.power -= 20;

        const dmg = Math.max(5, this.hero.attack * 2 - this.enemy.defense);
        this.enemy.hp -= dmg;

        this.ui.log(`${this.hero.name} unleashes Heavy Strike for ${dmg} damage!`);
        this.ui.updateUI();
    },

    /* ============================================================
       ABILITY: HEAL (15 power)
       ============================================================ */
    abilityHeal() {
        if (this.hero.power < 15) {
            this.ui.log("Not enough power to Heal.");
            this.turnInProgress = false;
            return;
        }

        this.hero.power -= 15;

        const healAmt = Math.floor(this.hero.maxHp * 0.25);
        this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + healAmt);

        this.ui.log(`${this.hero.name} heals for ${healAmt} HP.`);
        this.ui.updateUI();
    },

    /* ============================================================
       ENEMY TURN
       ============================================================ */
    enemyTurn() {
        if (this.enemy.hp <= 0) return;

        const dmg = Math.max(1, this.enemy.attack - this.hero.defense);
        this.hero.hp -= dmg;

        this.ui.log(`${this.enemy.name} attacks for ${dmg} damage!`);
        this.ui.updateUI();

        // Check defeat
        if (this.hero.hp <= 0) {
            this.hero.hp = 0;
            this.ui.updateUI();
            this.ui.log(`${this.hero.name} has fallen...`);
            this.ui.showResult("defeat");
            return;
        }

        // End turn
        this.turnInProgress = false;
    }
};

/* ============================================================
   GLOBAL ENTRY POINT FOR QUEST COMBAT
   ============================================================ */
window.runQuestCombat = function (hero, enemy, ui) {
    window.questCombatEngine.start(hero, enemy, ui);
};
