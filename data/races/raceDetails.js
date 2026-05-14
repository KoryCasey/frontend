/* ============================================================
   SHADOWSKINGS — RACE DETAILS REGISTRY
   Exposes raceDetails for RaceTroopGenerator + TacticalCombatPanel
   ============================================================ */

window.raceDetails = {
    "ashenforged": {
        "name": "Ashenforged",
        "description": "Warriors born from volcanic flame and hardened ash.",
        "identity": "Aggressive frontline race with fire‑based abilities.",
        "specialAbilities": [
            "Molten Blood – Returns minor fire damage to attackers.",
            "Cinder Surge – Attack increases when army strength drops below 50%.",
            "Lava Ward – Reduced damage from fire and heat‑based attacks."
        ],
        "passiveTraits": [
            "Fire Affinity",
            "Heat Resistance",
            "Volcanic Endurance"
        ]
    },

    "celestials": {
        "name": "Celestials",
        "description": "Divine beings wielding radiant power and holy discipline.",
        "identity": "Defensive radiant race with strong healing and holy damage.",
        "specialAbilities": [
            "Radiant Blessing – Heals troops slightly every world tick.",
            "Holy Barrier – Reduced damage from shadow and undead.",
            "Judgment Strike – Bonus damage against undead units."
        ],
        "passiveTraits": [
            "Light Affinity",
            "Purity of Form",
            "Divine Discipline"
        ]
    },

    "deepkin": {
        "name": "Deepkin",
        "description": "Ocean‑born warriors who command tides and abyssal beasts.",
        "identity": "Balanced water‑aligned race with strong defense.",
        "specialAbilities": [
            "Tidal Shield – Increased defense during the first round of combat.",
            "Abyssal Pull – Chance to disrupt enemy formation.",
            "Pressure Surge – Bonus attack in coastal regions."
        ],
        "passiveTraits": [
            "Water Affinity",
            "Pressure Hardened",
            "Abyssal Instinct"
        ]
    },

    "frostborne": {
        "name": "Frostborne",
        "description": "Cold‑forged warriors who thrive in ice and storm.",
        "identity": "High‑defense ice race with strong attrition power.",
        "specialAbilities": [
            "Winter's Grasp – Chance to slow enemy attack speed.",
            "Frozen Resolve – Reduced morale loss.",
            "Blizzard Aura – Minor cold damage over time to attackers."
        ],
        "passiveTraits": [
            "Cold Affinity",
            "Frost Resistance",
            "Glacial Endurance"
        ]
    },

    "highborne": {
        "name": "Highborne",
        "description": "Ancient nobles with unmatched arcane mastery.",
        "identity": "High‑magic race with powerful spellcasters.",
        "specialAbilities": [
            "Arcane Surge – Increased spell damage.",
            "Mana Flow – Reduced mana cost for abilities.",
            "Eldritch Insight – Bonus research speed."
        ],
        "passiveTraits": [
            "Arcane Affinity",
            "Ancient Bloodline",
            "Mystic Precision"
        ]
    },

    "ironbound": {
        "name": "Ironbound",
        "description": "Steel‑clad warriors and master engineers.",
        "identity": "Tanky mechanical race with strong siege units.",
        "specialAbilities": [
            "Reinforced Plating – Reduced physical damage.",
            "Engineer’s Ingenuity – Faster siege construction.",
            "Overclock – Temporary attack boost for mechanical units."
        ],
        "passiveTraits": [
            "Metal Affinity",
            "Steel Discipline",
            "Forgemaster Heritage"
        ]
    },

    "sandborn": {
        "name": "Sandborn",
        "description": "Desert warriors who harness heat, mirage, and endurance.",
        "identity": "Fast, evasive desert race with heat synergy.",
        "specialAbilities": [
            "Mirage Veil – Chance to dodge attacks.",
            "Sunfire – Bonus damage in desert regions.",
            "Endless Dunes – Reduced movement penalties."
        ],
        "passiveTraits": [
            "Heat Affinity",
            "Mirage Instinct",
            "Desert Endurance"
        ]
    },

    "shadowborn": {
        "name": "Shadowborn",
        "description": "Masters of stealth, deception, and assassination.",
        "identity": "High‑crit stealth race with ambush bonuses.",
        "specialAbilities": [
            "Shadowstep – Chance to avoid first attack in combat.",
            "Assassin’s Mark – Increased critical strike chance.",
            "Nightfall – Bonus attack during nighttime cycles."
        ],
        "passiveTraits": [
            "Shadow Affinity",
            "Silent Movement",
            "Killer Instinct"
        ]
    },

    "stormkin": {
        "name": "Stormkin",
        "description": "Lightning‑charged warriors with overwhelming force.",
        "identity": "High‑burst lightning race with fast units.",
        "specialAbilities": [
            "Thunderstrike – Chance to deal chain lightning.",
            "Storm Shield – Reduced ranged damage.",
            "Tempest Fury – Attack speed increases in storms."
        ],
        "passiveTraits": [
            "Lightning Affinity",
            "Stormborn",
            "Static Charge"
        ]
    },

    "undying": {
        "name": "Undying",
        "description": "Necrotic legions that rise again and again.",
        "identity": "Slow, relentless undead race with resurrection.",
        "specialAbilities": [
            "Reanimation – Fallen troops may revive.",
            "Death Aura – Minor morale damage to enemies.",
            "Bone Ward – Reduced physical damage."
        ],
        "passiveTraits": [
            "Undead",
            "Fearless",
            "Necrotic Resilience"
        ]
    },

    "voidspawn": {
        "name": "Voidspawn",
        "description": "Entities shaped by the void, unpredictable and unstable.",
        "identity": "Chaotic eldritch race with distortion effects.",
        "specialAbilities": [
            "Reality Warp – Random stat fluctuations.",
            "Void Pulse – Chance to disrupt enemy abilities.",
            "Entropy Field – Reduces enemy defense."
        ],
        "passiveTraits": [
            "Void Affinity",
            "Unstable Essence",
            "Eldritch Instinct"
        ]
    },

    "wildborne": {
        "name": "Wildborne",
        "description": "Primal warriors bound to nature’s fury.",
        "identity": "Nature‑aligned race with strong regeneration.",
        "specialAbilities": [
            "Wild Regrowth – Minor healing each round.",
            "Primal Roar – Chance to stun enemies.",
            "Nature’s Wrath – Bonus damage in forests."
        ],
        "passiveTraits": [
            "Nature Affinity",
            "Beast Instinct",
            "Spirit‑Touched"
        ]
    },

    "humans": {
        "name": "Humans",
        "description": "Versatile and disciplined soldiers capable of adapting to any battlefield.",
        "identity": "Balanced, adaptable race with training bonuses.",
        "specialAbilities": [
            "Tactical Discipline – Reduced training time.",
            "Coordinated Strike – Bonus damage when outnumbering enemies.",
            "Adaptive Strategy – Small bonuses based on enemy race."
        ],
        "passiveTraits": [
            "Versatility",
            "Discipline",
            "Strategic Insight"
        ]
    },

    "orc": {
        "name": "Orc",
        "description": "Brutal warriors driven by raw strength and relentless aggression.",
        "identity": "High‑attack berserker race with rage mechanics.",
        "specialAbilities": [
            "Bloodrage – Attack increases as HP decreases.",
            "War Drums – Boosts morale of nearby troops.",
            "Savage Momentum – Bonus damage on first strike."
        ],
        "passiveTraits": [
            "Brutal Strength",
            "Thick Hide",
            "Battle Frenzy"
        ]
    },

    "elf": {
        "name": "Elf",
        "description": "Graceful warriors of ancient forests, masters of precision and agility.",
        "identity": "High‑accuracy ranged race with magic synergy.",
        "specialAbilities": [
            "Forest Grace – Increased evasion.",
            "Starshot – Chance for piercing arrows.",
            "Nature’s Harmony – Reduced mana cost."
        ],
        "passiveTraits": [
            "Agility",
            "Arcane Sensitivity",
            "Forestborn"
        ]
    },

    "stonekin": {
        "name": "Stonekin",
        "description": "Mountain‑forged warriors of iron discipline and unbreakable resilience.",
        "identity": "High‑defense tank race with siege bonuses.",
        "specialAbilities": [
            "Stoneform – Temporary massive defense boost.",
            "Runic Shield – Reduced magic damage.",
            "Mountain’s Wrath – Bonus damage in mountain regions."
        ],
        "passiveTraits": [
            "Stone Affinity",
            "Runic Blood",
            "Unbreakable Will"
        ]
    },

    "dragonkin": {
        "name": "Dragonkin",
        "description": "Scaled descendants of ancient dragons, wielding overwhelming might.",
        "identity": "High‑power elite race with elemental fury.",
        "specialAbilities": [
            "Dragonfire – Chance to deal fire splash damage.",
            "Scaled Hide – Reduced physical damage.",
            "Ancient Fury – Increased attack during long battles."
        ],
        "passiveTraits": [
            "Dragon Blood",
            "Elemental Affinity",
            "Fear Aura"
        ]
    },

    "faeborn": {
        "name": "Faeborn",
        "description": "Mystic children of the ancient fae courts.",
        "identity": "Illusion‑based magic race with charm effects.",
        "specialAbilities": [
            "Glamour – Chance to confuse enemies.",
            "Fae Trickery – Reduced enemy accuracy.",
            "Enchanted Bloom – Minor healing aura."
        ],
        "passiveTraits": [
            "Fae Heritage",
            "Illusion Affinity",
            "Spirit‑Touched"
        ]
    },

    "beastkin": {
        "name": "Beastkin",
        "description": "Savage shapeshifters and tribal hunters.",
        "identity": "Fast, feral race with strong burst damage.",
        "specialAbilities": [
            "Blood Hunt – Bonus damage to wounded enemies.",
            "Beast Shift – Temporary stat boost.",
            "Totem Fury – Increased morale."
        ],
        "passiveTraits": [
            "Primal Instinct",
            "Ferocity",
            "Pack Tactics"
        ]
    },

    "demonkin": {
        "name": "Demonkin",
        "description": "Hell‑forged warriors born of flame and corruption.",
        "identity": "High‑damage demonic race with dark magic.",
        "specialAbilities": [
            "Hellfire – Chance to burn enemies.",
            "Demonic Pact – Increased attack at the cost of HP.",
            "Infernal Roar – Reduces enemy morale."
        ],
        "passiveTraits": [
            "Demon Blood",
            "Fire Affinity",
            "Corruption Aura"
        ]
    },

    "giantkin": {
        "name": "Giantkin",
        "description": "Colossal warriors descended from ancient titans.",
        "identity": "Slow, devastating race with massive siege power.",
        "specialAbilities": [
            "Titan Smash – High chance to stun enemies.",
            "Earthshaker – Bonus damage to structures.",
            "Giant’s Endurance – Reduced damage from small units."
        ],
        "passiveTraits": [
            "Titan Blood",
            "Massive Frame",
            "Earth Affinity"
        ]
    },

    "trollborn": {
        "name": "Trollborn",
        "description": "Regenerating swamp‑dwellers with monstrous strength.",
        "identity": "Regeneration‑focused race with strong sustain.",
        "specialAbilities": [
            "Rapid Regrowth – Regenerates HP each round.",
            "Swamp Ambush – Bonus damage in wetlands.",
            "Troll Rage – Increased attack after taking damage."
        ],
        "passiveTraits": [
            "Regeneration",
            "Thick Hide",
            "Swampborn"
        ]
    },

    "lycanborn": {
        "name": "Lycanborn",
        "description": "Moon‑cursed warriors who shift between human and beast.",
        "identity": "Fast, high‑crit race with transformation mechanics.",
        "specialAbilities": [
            "Moonshift – Temporary transformation with boosted stats.",
            "Howl of Terror – Chance to frighten enemies.",
            "Lunar Blessing – Bonus attack at night."
        ],
        "passiveTraits": [
            "Beast Instinct",
            "Lunar Affinity",
            "Savage Reflexes"
        ]
    },

    "golemforged": {
        "name": "Golemforged",
        "description": "Arcane constructs shaped from stone and metal.",
        "identity": "Slow, tanky construct race with high durability.",
        "specialAbilities": [
            "Runic Core – Reduced magic damage.",
            "Overload – Temporary attack boost.",
            "Stonewall – Massive defense increase when stationary."
        ],
        "passiveTraits": [
            "Construct",
            "Runic Bond",
            "Heavy Plating"
        ]
    },

    "serpentkin": {
        "name": "Serpentkin",
        "description": "Cunning reptilian warriors who strike with venom and stealth.",
        "identity": "Poison‑focused ambush race with high agility.",
        "specialAbilities": [
            "Venom Bite – Applies poison damage over time.",
            "Hypnotic Gaze – Chance to stun enemies.",
            "Sandstrike – Bonus damage when attacking first."
        ],
        "passiveTraits": [
            "Cold Blooded",
            "Venom Affinity",
            "Silent Movement"
        ]
    },

    "avian": {
        "name": "Avian",
        "description": "Sky‑born warriors who command the winds.",
        "identity": "High‑mobility aerial race with strong ranged units.",
        "specialAbilities": [
            "Windstep – Increased movement speed.",
            "Skyfall – Bonus damage when attacking from higher elevation.",
            "Stormcall – Chance to summon lightning."
        ],
        "passiveTraits": [
            "Flight",
            "Wind Affinity",
            "Keen Vision"
        ]
    },

    "high_elf": {
        "name": "High Elf",
        "description": "Noble warriors of ancient lineage, wielding precision, grace, and disciplined spellcraft.",
        "identity": "Elite arcane race with high accuracy, magical synergy, and disciplined formations.",
        "specialAbilities": [
            "Arcane Precision – Increased accuracy for ranged and magical attacks.",
            "Ethereal Step – Chance to evade the first attack in combat.",
            "Highborn Focus – Reduced mana cost for spell‑using units."
        ],
        "passiveTraits": [
            "Arcane Affinity",
            "Graceful Movement",
            "Ancient Discipline"
        ]
    },

    "halfling": {
        "name": "Halfling",
        "description": "Small in stature but unmatched in agility, cunning, and camaraderie.",
        "identity": "Evasive, morale‑boosting race with high luck and strong group synergy.",
        "specialAbilities": [
            "Lucky Strike – Small chance for attacks to deal bonus damage.",
            "Quickstep – Increased evasion against larger foes.",
            "Hearthbond – Nearby allies gain a small morale boost."
        ],
        "passiveTraits": [
            "High Agility",
            "Clever Instincts",
            "Community Spirit"
        ]
    }
};
