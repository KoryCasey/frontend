// ============================================================
// SHADOWSKINGS — ARCANE DATA (RESTORED ORIGINAL STRUCTURE)
// Compatible with backup ArcaneFX + arcanePanel + ArcaneUnlocks
// ============================================================

window.ArcaneData = {

    // ------------------------------------------------------------
    // RACE MAGIC BONUSES
    // ------------------------------------------------------------
    raceMagic: {
        human:  { spellPower: 1.0, ritualSpeed: 1.0,  description: "Balanced arcane affinity." },
        elf:    { spellPower: 1.25, ritualSpeed: 1.15, description: "Superior spellcasters with fast ritual channeling." },
        dwarf:  { spellPower: 0.9, ritualSpeed: 1.4,  description: "Slow casters but unmatched ritual endurance." },
        orc:    { spellPower: 1.4, ritualSpeed: 0.8,  description: "Brutal, unstable magic with explosive output." },
        undead: { spellPower: 1.1, ritualSpeed: 1.25, description: "Masters of necrotic rituals and soul-binding." }
    },

    // ------------------------------------------------------------
    // SPELLS (Tier 1–2)
    // ------------------------------------------------------------
    spells: [
        { id: "fire_burst",    name: "Fire Burst",    description: "Ignites the battlefield with a burst of flame.", element: "fire",  color: "#ff4500", radius: 70,  duration: 1500, category: "spell" },
        { id: "frost_nova",    name: "Frost Nova",    description: "A chilling blast that freezes the ground.",     element: "frost", color: "#66ccff", radius: 60,  duration: 1600, category: "spell" },
        { id: "shadow_bolt",   name: "Shadow Bolt",   description: "A bolt of condensed darkness.",                element: "shadow",color: "#6b21a8", radius: 50,  duration: 1200, category: "spell" },
        { id: "holy_wave",     name: "Holy Wave",     description: "A radiant pulse that purifies the land.",      element: "holy",  color: "#fff7b2", radius: 80,  duration: 1800, category: "spell" },

        { id: "fire_lance",    name: "Fire Lance",    description: "A focused spear of flame.",                    element: "fire",  color: "#ff6b3a", radius: 40,  duration: 1200, category: "spell" },
        { id: "frost_shards",  name: "Frost Shards",  description: "Shards of ice that slow enemies.",             element: "frost", color: "#9bdcff", radius: 45,  duration: 1300, category: "spell" },
        { id: "storm_surge",   name: "Storm Surge",   description: "A surge of crackling energy.",                 element: "storm", color: "#7dd3fc", radius: 50,  duration: 1300, category: "spell" },
        { id: "shadow_grasp",  name: "Shadow Grasp",  description: "Tendrils of darkness sap strength.",           element: "shadow",color: "#4b164a", radius: 45,  duration: 1400, category: "spell" },

        // Tier 2 Ritual Spells (still spells for ArcaneFX.cast)
        { id: "infernoCircle", name: "Inferno Circle", description: "Encircles a region in roaring flame.",        element: "fire",  color: "#ff3b1f", radius: 120, duration: 4000, category: "spell" },
        { id: "blizzardVeil",  name: "Blizzard Veil",  description: "Shrouds the land in a blizzard.",             element: "frost", color: "#c4f1ff", radius: 130, duration: 4500, category: "spell" },
        { id: "chainLightning",name: "Chain Lightning Storm", description: "Chained lightning leaps between foes.",element: "storm", color: "#a5f3fc", radius: 110, duration: 3800, category: "spell" },
        { id: "nightfall",     name: "Nightfall",      description: "Blankets the battlefield in darkness.",       element: "shadow",color: "#111827", radius: 140, duration: 5000, category: "spell" }
    ],

    // ------------------------------------------------------------
    // WORLD SPELLS (Tier 3)
    // ------------------------------------------------------------
    worldSpells: [
        { id: "meteorStrike", name: "Meteor Strike", description: "Calls down a colossal meteor.", element: "fire",  color: "#ff7043", radius: 200, duration: 6000, category: "worldSpell" },
        { id: "absoluteZero", name: "Absolute Zero", description: "Freezes armies to impossible lows.", element: "frost", color: "#e0f7ff", radius: 200, duration: 6500, category: "worldSpell" },
        { id: "tempestWrath", name: "Tempest Wrath", description: "Summons a cataclysmic storm.", element: "storm", color: "#bae6fd", radius: 200, duration: 6500, category: "worldSpell" },
        { id: "eclipse",      name: "Eclipse",      description: "Blots out the sun.", element: "shadow", color: "#020617", radius: 220, duration: 7000, category: "worldSpell" }
    ],

    // ------------------------------------------------------------
    // SUMMONS (Tier 1–4)
    // ------------------------------------------------------------
    summons: [
        { id: "summon_wisp",    name: "Summon Wisp",    description: "Calls forth a guiding wisp.", color: "#a78bfa", radius: 80,  duration: 2000, category: "summon" },
        { id: "summon_golem",   name: "Summon Stone Golem", description: "Animates a massive stone guardian.", color: "#9ca3af", radius: 100, duration: 2500, category: "summon" },
        { id: "summon_phantom", name: "Summon Phantom", description: "Materializes a spectral warrior.", color: "#7f1d1d", radius: 90, duration: 2200, category: "summon" },

        // Mythic Dragons
        { id: "emberwyrm",    name: "Summon Emberwyrm",    description: "Summons an ancient fire wyrm.", element: "fire",  color: "#ff6a3d", radius: 160, duration: 8000, category: "summon" },
        { id: "frostwyrm",    name: "Summon Frostwyrm",    description: "Summons a frost wyrm.",        element: "frost", color: "#dbeafe", radius: 160, duration: 8000, category: "summon" },
        { id: "stormDragon",  name: "Summon Storm Dragon", description: "Summons a storm dragon.",       element: "storm", color: "#e0f2fe", radius: 170, duration: 8500, category: "summon" },
        { id: "voidDragon",   name: "Summon Void Dragon",  description: "Summons a void dragon.",        element: "shadow",color: "#111827", radius: 180, duration: 9000, category: "summon" }
    ],

    // ------------------------------------------------------------
    // RITUALS (Non-world)
    // ------------------------------------------------------------
    rituals: [
        { id: "ritual_of_power",   name: "Ritual of Power",   description: "Empowers your kingdom.", color: "#8b5cf6", radius: 120, duration: 5000, category: "ritual" },
        { id: "ritual_of_binding", name: "Ritual of Binding", description: "Binds wandering spirits.", color: "#4b5563", radius: 140, duration: 6000, category: "ritual" },
        { id: "ritual_of_decay",   name: "Ritual of Decay",   description: "Unleashes necrotic energy.", color: "#581c87", radius: 150, duration: 7000, category: "ritual" }
    ],

    // ------------------------------------------------------------
    // SHIELDS
    // ------------------------------------------------------------
    shields: {
        "1h":  "#6d28d9",
        "4h":  "#4c1d95",
        "12h": "#3b0764",
        "24h": "#1e1b4b"
    }
};
