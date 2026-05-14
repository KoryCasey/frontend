/* ============================================================
   SHADOWSKINGS — COMBAT ABILITIES (GLOBAL VERSION)
   ============================================================ */

window.Abilities = {
    hero: {
        // ------------------------------------------------------
        // CORE MELEE / GENERIC
        // ------------------------------------------------------
        attack: {
            name: "Attack",
            cost: 0,
            cooldown: 0,
            execute(user, target) {
                const atk = user.attack || user.stats?.attack || 0;
                const def = target.defense || target.stats?.defense || 0;
                const dmg = Math.max(1, atk - def);
                target.hp -= dmg;
                return `${user.name} attacks ${target.name} for ${dmg} damage.`;
            }
        },

        bash: {
            name: "Bash",
            cost: 10,
            cooldown: 2,
            execute(user, target) {
                const atk = user.attack || user.stats?.attack || 0;
                const dmg = Math.floor(atk * 1.2);
                target.hp -= dmg;

                const stunned = Math.random() < 0.25;
                if (stunned) target.stunned = 1;

                return `${user.name} bashes ${target.name} for ${dmg} damage${stunned ? " and stuns!" : "."}`;
            }
        },

        heavyStrike: {
            name: "Heavy Strike",
            cost: 20,
            cooldown: 3,
            execute(user, target) {
                const atk = user.attack || user.stats?.attack || 0;
                const dmg = Math.floor(atk * 1.8);
                target.hp -= dmg;
                return `${user.name} uses Heavy Strike on ${target.name} for ${dmg} damage.`;
            }
        },

        cleave: {
            name: "Cleave",
            cost: 15,
            cooldown: 2,
            execute(user, target) {
                const atk = user.attack || user.stats?.attack || 0;
                const dmg = Math.floor(atk * 1.4);
                target.hp -= dmg;
                return `${user.name} cleaves ${target.name} for ${dmg} damage.`;
            }
        },

        execute: {
            name: "Execute",
            cost: 25,
            cooldown: 4,
            execute(user, target) {
                const maxHp = target.maxHp || target.stats?.health || 1;
                if (target.hp < maxHp * 0.25) {
                    target.hp = 0;
                    return `${user.name} EXECUTES ${target.name}!`;
                }
                const atk = user.attack || user.stats?.attack || 0;
                const dmg = Math.floor(atk);
                target.hp -= dmg;
                return `${user.name} attempts Execute on ${target.name} for ${dmg} damage.`;
            }
        },

        heal: {
            name: "Heal",
            cost: 15,
            cooldown: 3,
            execute(user, target) {
                const tgt = target || user;
                const maxHp = tgt.maxHp || tgt.stats?.health || 1;
                const amt = Math.floor(maxHp * 0.25);
                tgt.hp = Math.min(maxHp, tgt.hp + amt);
                return `${user.name} heals ${tgt.name} for ${amt} HP.`;
            }
        },

        // ------------------------------------------------------
        // RANGED (ARDYN)
        // ------------------------------------------------------
        rangedShot: {
            name: "Ranged Shot",
            cost: 0,
            cooldown: 0,
            execute(user, target) {
                const rng = user.ranged || user.stats?.ranged || 0;
                const def = target.defense || target.stats?.defense || 0;
                const dmg = Math.max(1, Math.floor(rng * 1.0) - def);
                target.hp -= dmg;
                return `${user.name} fires a shot at ${target.name} for ${dmg} damage.`;
            }
        },

        multiShot: {
            name: "Multi-Shot",
            cost: 15,
            cooldown: 2,
            execute(user, target) {
                const rng = user.ranged || user.stats?.ranged || 0;
                const def = target.defense || target.stats?.defense || 0;
                const dmg = Math.max(1, Math.floor(rng * 0.9) - def);
                target.hp -= dmg;
                return `${user.name} unleashes Multi-Shot on ${target.name} for ${dmg} damage.`;
            }
        },

        poisonArrow: {
            name: "Poison Arrow",
            cost: 20,
            cooldown: 3,
            execute(user, target) {
                const rng = user.ranged || user.stats?.ranged || 0;
                const def = target.defense || target.stats?.defense || 0;
                const dmg = Math.max(1, Math.floor(rng * 0.8) - def);
                target.hp -= dmg;
                target.poison = (target.poison || 0) + 3; // simple DOT counter
                return `${user.name} hits ${target.name} with a Poison Arrow for ${dmg} damage.`;
            }
        },

        piercingArrow: {
            name: "Piercing Arrow",
            cost: 25,
            cooldown: 3,
            execute(user, target) {
                const rng = user.ranged || user.stats?.ranged || 0;
                const def = target.defense || target.stats?.defense || 0;
                const effectiveDef = Math.floor(def * 0.5);
                const dmg = Math.max(1, Math.floor(rng * 1.2) - effectiveDef);
                target.hp -= dmg;
                return `${user.name} fires a Piercing Arrow at ${target.name} for ${dmg} damage.`;
            }
        },

        cripplingShot: {
            name: "Crippling Shot",
            cost: 20,
            cooldown: 3,
            execute(user, target) {
                const rng = user.ranged || user.stats?.ranged || 0;
                const def = target.defense || target.stats?.defense || 0;
                const dmg = Math.max(1, Math.floor(rng * 0.9) - def);
                target.hp -= dmg;
                target.speed = Math.max(1, (target.speed || target.stats?.speed || 1) - 3);
                return `${user.name} cripples ${target.name} for ${dmg} damage, reducing their speed.`;
            }
        },

        // ------------------------------------------------------
        // MAGIC (KAEL)
        // ------------------------------------------------------
        magicBolt: {
            name: "Magic Bolt",
            cost: 0,
            cooldown: 0,
            execute(user, target) {
                const mag = user.magic || user.stats?.magic || 0;
                const res = target.resistance || target.stats?.resistance || 0;
                const dmg = Math.max(1, Math.floor(mag * 1.0) - res);
                target.hp -= dmg;
                return `${user.name} hurls a Magic Bolt at ${target.name} for ${dmg} damage.`;
            }
        },

        fireball: {
            name: "Fireball",
            cost: 20,
            cooldown: 2,
            execute(user, target) {
                const mag = user.magic || user.stats?.magic || 0;
                const res = target.resistance || target.stats?.resistance || 0;
                const dmg = Math.max(1, Math.floor(mag * 1.5) - res);
                target.hp -= dmg;
                return `${user.name} casts Fireball on ${target.name} for ${dmg} damage.`;
            }
        },

        iceSpike: {
            name: "Ice Spike",
            cost: 15,
            cooldown: 2,
            execute(user, target) {
                const mag = user.magic || user.stats?.magic || 0;
                const res = target.resistance || target.stats?.resistance || 0;
                const dmg = Math.max(1, Math.floor(mag * 1.2) - res);
                target.hp -= dmg;
                const frozen = Math.random() < 0.25;
                if (frozen) target.stunned = 1;
                return `${user.name} impales ${target.name} with Ice Spike for ${dmg} damage${frozen ? " and freezes them!" : "."}`;
            }
        },

        arcaneShield: {
            name: "Arcane Shield",
            cost: 15,
            cooldown: 3,
            execute(user, target) {
                const tgt = target || user;
                const baseDef = tgt.defense || tgt.stats?.defense || 0;
                tgt.defense = baseDef + 10;
                return `${user.name} conjures an Arcane Shield around ${tgt.name}, boosting defense.`;
            }
        },

        chainLightning: {
            name: "Chain Lightning",
            cost: 30,
            cooldown: 4,
            execute(user, target) {
                const mag = user.magic || user.stats?.magic || 0;
                const res = target.resistance || target.stats?.resistance || 0;
                const dmg = Math.max(1, Math.floor(mag * 1.3) - res);
                target.hp -= dmg;
                return `${user.name} unleashes Chain Lightning on ${target.name} for ${dmg} damage.`;
            }
        },

        // ------------------------------------------------------
        // TANK / DEFENSIVE (UNCROWNED)
        // ------------------------------------------------------
        shieldWall: {
            name: "Shield Wall",
            cost: 20,
            cooldown: 4,
            execute(user, target) {
                const baseDef = user.defense || user.stats?.defense || 0;
                user.defense = baseDef + 15;
                return `${user.name} raises a Shield Wall, greatly increasing defense.`;
            }
        },

        taunt: {
            name: "Taunt",
            cost: 10,
            cooldown: 2,
            execute(user, target) {
                user.taunt = 2; // simple flag enemies could check
                return `${user.name} taunts the enemy, drawing their attention!`;
            }
        }
    },

    enemy: {
        bite: {
            name: "Bite",
            cost: 0,
            cooldown: 0,
            execute(user, target) {
                const dmg = Math.floor((user.attack || user.stats?.attack || 0) * 1.1);
                target.hp -= dmg;
                return `${user.name} bites ${target.name} for ${dmg} damage.`;
            }
        },

        claw: {
            name: "Claw",
            cost: 0,
            cooldown: 1,
            execute(user, target) {
                const dmg = Math.floor((user.attack || user.stats?.attack || 0) * 1.3);
                target.hp -= dmg;
                return `${user.name} claws ${target.name} for ${dmg} damage.`;
            }
        },

        bleed: {
            name: "Bleed",
            cost: 0,
            cooldown: 2,
            execute(user, target) {
                const dmg = Math.floor((user.attack || user.stats?.attack || 0) * 1.2);
                target.hp -= dmg;
                target.bleed = (target.bleed || 0) + 3;
                return `${user.name} inflicts a bleeding wound on ${target.name} for ${dmg} damage.`;
            }
        }
    }
};
