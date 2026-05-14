// ======================================================================
// SHADOWSKINGS — PARTY COMBAT ENGINE (FULL ABILITY + STAT NORMALIZATION)
// ======================================================================

console.log("[partyCombatEngine] Loaded");

window.partyCombatEngine = {

    ui: null,
    heroes: [],
    enemies: [],
    turnOrder: [],
    turnIndex: 0,
    log: [],

    // ------------------------------------------------------------------
    // START COMBAT
    // ------------------------------------------------------------------
    start(heroes, enemies, ui) {
        this.ui = ui;

        // Shared references so UI and engine see same HP/power changes
        this.heroes = heroes;
        this.enemies = enemies;
        this.log = [];

        // Normalize heroes from their stats + existing fields
        this.heroes.forEach(h => {
            const s = h.stats || {};

            h.maxHp = h.maxHp || s.health || h.hp || 1;
            h.hp = (typeof h.hp === "number") ? h.hp : (s.health || h.maxHp);

            h.maxPower = h.maxPower || s.power || 100;
            h.power = (typeof h.power === "number") ? h.power : (s.power || 0);

            h.attack = (h.attack ?? s.attack ?? 0);
            h.magic = (h.magic ?? s.magic ?? 0);
            h.ranged = (h.ranged ?? s.ranged ?? 0);

            h.defense = (h.defense ?? s.defense ?? 0);
            h.resistance = (h.resistance ?? s.resistance ?? 0);
            h.speed = (h.speed ?? s.speed ?? 10);

            h.abilities = Array.isArray(h.abilities) ? h.abilities : ["attack"];
            h._cooldowns = h._cooldowns || {};
        });

        // Normalize enemies from their own fields (and stats if present)
        this.enemies.forEach(e => {
            const s = e.stats || {};

            e.maxHp = e.maxHp || s.health || e.hp || 1;
            e.hp = (typeof e.hp === "number") ? e.hp : (s.health || e.maxHp);

            e.maxPower = e.maxPower || s.power || 100;
            e.power = (typeof e.power === "number") ? e.power : (s.power || 0);

            e.attack = (e.attack ?? s.attack ?? 0);
            e.magic = (e.magic ?? s.magic ?? 0);
            e.ranged = (e.ranged ?? s.ranged ?? 0);

            e.defense = (e.defense ?? s.defense ?? 0);
            e.resistance = (e.resistance ?? s.resistance ?? 0);
            e.speed = (e.speed ?? s.speed ?? 5);

            if (!Array.isArray(e.abilities)) e.abilities = [];
            e._cooldowns = e._cooldowns || {};
        });

        this._buildTurnOrder();
        this.ui.updateUI();
        this._nextTurn();
    },

    // ------------------------------------------------------------------
    // BUILD TURN ORDER (Speed-Based)
    // ------------------------------------------------------------------
    _buildTurnOrder() {
        this.turnOrder = [];

        this.heroes.forEach(h => {
            this.turnOrder.push({ type: "hero", unit: h });
        });

        this.enemies.forEach(e => {
            this.turnOrder.push({ type: "enemy", unit: e });
        });

        this.turnOrder.sort((a, b) => (b.unit.speed || 0) - (a.unit.speed || 0));
        this.turnIndex = 0;
    },

    // ------------------------------------------------------------------
    // MAIN TURN LOOP
    // ------------------------------------------------------------------
    _nextTurn() {
        if (this._allEnemiesDead()) return this._victory();
        if (this._allHeroesDead()) return this._defeat();

        if (this.turnIndex >= this.turnOrder.length) {
            this.turnIndex = 0;
        }

        const entry = this.turnOrder[this.turnIndex];
        const unit = entry.unit;

        // Tick cooldowns at the start of each unit's turn
        this._tickCooldowns(unit);

        if (entry.type === "hero") {
            this._heroTurn(unit);
        } else {
            this._enemyTurn(unit);
            this.turnIndex++;
            this.ui.updateUI();
            setTimeout(() => this._nextTurn(), 600);
        }
    },

    // ------------------------------------------------------------------
    // HERO TURN (MANUAL, FULL ABILITIES)
    // ------------------------------------------------------------------
    _heroTurn(hero) {
        if (hero.hp <= 0) {
            this.turnIndex++;
            return this._nextTurn();
        }

        const abilities = this._getHeroAbilities(hero);

        this.ui.requestHeroAction(hero, abilities, (abilityKey) => {
            this._executeHeroAbility(hero, abilityKey);
        });
    },

    _getHeroAbilities(hero) {
        const defs = window.Abilities?.hero || {};
        return hero.abilities
            .map(key => ({
                key,
                def: defs[key]
            }))
            .filter(a => !!a.def);
    },

    _executeHeroAbility(hero, abilityKey) {
        const defs = window.Abilities?.hero || {};
        const ability = defs[abilityKey];

        if (!ability) {
            this._log(`${hero.name} tries to use an unknown ability.`);
            this.turnIndex++;
            this.ui.updateUI();
            return this._nextTurn();
        }

        hero._cooldowns = hero._cooldowns || {};

        // Check cost
        if ((ability.cost || 0) > (hero.power || 0)) {
            this._log(`${hero.name} does not have enough power for ${ability.name}.`);
            this.turnIndex++;
            this.ui.updateUI();
            return this._nextTurn();
        }

        // Check cooldown
        if ((hero._cooldowns[abilityKey] || 0) > 0) {
            this._log(`${ability.name} is still on cooldown.`);
            this.turnIndex++;
            this.ui.updateUI();
            return this._nextTurn();
        }

        let logText = "";

        // Determine target:
        // - Heal: self
        // - Everything else: first alive enemy
        if (abilityKey === "heal") {
            logText = ability.execute(hero, hero);
        } else {
            const target = this.enemies.find(e => e.hp > 0);
            if (!target) {
                this.turnIndex++;
                this.ui.updateUI();
                return this._nextTurn();
            }
            logText = ability.execute(hero, target);
        }

        // Apply cost and cooldown
        hero.power = Math.max(0, hero.power - (ability.cost || 0));
        if (ability.cooldown && ability.cooldown > 0) {
            hero._cooldowns[abilityKey] = ability.cooldown;
        }

        // Clamp HP for everyone
        this._clampAllHp();

        this._log(logText);

        this.turnIndex++;
        this.ui.updateUI();
        this._nextTurn();
    },

    // ------------------------------------------------------------------
    // ENEMY TURN (USES Abilities.enemy OR INLINE BOSS ABILITIES)
    // ------------------------------------------------------------------
    _enemyTurn(enemy) {
        if (enemy.hp <= 0) return;

        const aliveHeroes = this.heroes.filter(h => h.hp > 0);
        if (!aliveHeroes.length) return;

        const target = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)];

        const logText = this._executeEnemyAbility(enemy, target);
        this._log(logText);

        // Clamp HP after damage
        this._clampAllHp();
    },

    _executeEnemyAbility(enemy, target) {
        const enemyDefs = window.Abilities?.enemy || {};

        // Case 1: abilities is array of strings -> use Abilities.enemy
        if (enemy.abilities.length && typeof enemy.abilities[0] === "string") {
            const usable = enemy.abilities
                .map(key => enemyDefs[key])
                .filter(def => !!def);

            const ability = usable.length
                ? usable[Math.floor(Math.random() * usable.length)]
                : enemyDefs.bite || null;

            if (!ability) {
                const dmg = Math.max(1, enemy.attack - (target.defense || 0));
                target.hp -= dmg;
                return `${enemy.name} attacks ${target.name} for ${dmg} damage.`;
            }

            return ability.execute(enemy, target);
        }

        // Case 2: boss-style inline abilities (objects with power, type, etc.)
        if (enemy.abilities.length && typeof enemy.abilities[0] === "object") {
            const ability = enemy.abilities[Math.floor(Math.random() * enemy.abilities.length)];
            const basePower = ability.power || enemy.attack || 1;
            const dmg = Math.max(1, Math.floor(basePower - (target.resistance || 0) * 0.5));
            target.hp -= dmg;
            return `${enemy.name} uses ${ability.name} on ${target.name} for ${dmg} damage.`;
        }

        // Fallback: basic attack
        const dmg = Math.max(1, enemy.attack - (target.defense || 0));
        target.hp -= dmg;
        return `${enemy.name} attacks ${target.name} for ${dmg} damage.`;
    },

    // ------------------------------------------------------------------
    // COOLDOWNS
    // ------------------------------------------------------------------
    _tickCooldowns(unit) {
        if (!unit._cooldowns) return;
        Object.keys(unit._cooldowns).forEach(key => {
            if (unit._cooldowns[key] > 0) {
                unit._cooldowns[key]--;
            }
        });
    },

    // ------------------------------------------------------------------
    // HP CLAMP
    // ------------------------------------------------------------------
    _clampAllHp() {
        this.heroes.forEach(h => {
            h.hp = Math.min(h.maxHp, Math.max(0, h.hp));
        });
        this.enemies.forEach(e => {
            e.hp = Math.min(e.maxHp, Math.max(0, e.hp));
        });
    },

    // ------------------------------------------------------------------
    // VICTORY / DEFEAT
    // ------------------------------------------------------------------
    _victory() {
        this._log("Victory!");
        this.ui.updateUI();
        this.ui.showResult("victory");

        if (this.ui && typeof this.ui.onVictory === "function") {
            this.ui.onVictory();
        }
    },

    _defeat() {
        this._log("Defeat...");
        this.ui.updateUI();
        this.ui.showResult("defeat");

        if (this.ui && typeof this.ui.onDefeat === "function") {
            this.ui.onDefeat();
        }
    },

    // ------------------------------------------------------------------
    // CHECKS
    // ------------------------------------------------------------------
    _allEnemiesDead() {
        return this.enemies.every(e => e.hp <= 0);
    },

    _allHeroesDead() {
        return this.heroes.every(h => h.hp <= 0);
    },

    // ------------------------------------------------------------------
    // LOGGING
    // ------------------------------------------------------------------
    _log(text) {
        this.log.push(text);
        this.ui.log(text);
    }
};
