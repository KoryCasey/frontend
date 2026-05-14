console.log("[QuestData] Loaded");

window.QuestData = {
    quests: [
        {
            "id": 1,
            "name": "Gather Nightshade Herbs",
            "difficulty": "common",
            "time": 20,
            "rewards": { "gold": 15, "xp": 10, "heroXp": 10 }
        },
        {
            "id": 2,
            "name": "Scout the Whispering Woods",
            "difficulty": "common",
            "time": 25,
            "rewards": { "gold": 20, "xp": 12, "heroXp": 12 }
        },
        {
            "id": 3,
            "name": "Hunt the Forest Bandit",
            "difficulty": "common",
            "time": 0,
            "enemyId": "forest_bandit",
            "rewards": { "gold": 22, "xp": 14, "heroXp": 14 }
        },
        {
            "id": 4,
            "name": "Deliver Supplies to the Outpost",
            "difficulty": "common",
            "time": 35,
            "rewards": { "gold": 30, "xp": 18, "heroXp": 18 }
        },
        {
            "id": 5,
            "name": "Explore the Forgotten Tunnel",
            "difficulty": "common",
            "time": 40,
            "rewards": { "gold": 35, "xp": 22, "heroXp": 22 }
        },
        {
            "id": 6,
            "name": "Purge the Bog Spider Nest",
            "difficulty": "common",
            "time": 0,
            "enemyId": "bog_spider",
            "rewards": { "gold": 28, "xp": 20, "heroXp": 20 }
        },
        {
            "id": 7,
            "name": "Hunt the Shadow Wolf",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "shadow_wolf",
            "rewards": { "gold": 50, "xp": 35, "heroXp": 40, "gear": "gauntlet_right_shadow" }
        },
        {
            "id": 8,
            "name": "Track the Wild Boar",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "wild_boar_corrupted",
            "rewards": { "gold": 40, "xp": 28, "heroXp": 28 }
        },
        {
            "id": 9,
            "name": "Cleanse the Rotting Crawler Den",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "rotting_crawler",
            "rewards": { "gold": 42, "xp": 30, "heroXp": 30 }
        },
        {
            "id": 10,
            "name": "Ambush in the Blackwood",
            "difficulty": "uncommon",
            "time": 0,
            "enemies": ["shadow_wolf", "shadow_wolf", "grave_stalker"],
            "rewards": { "gold": 90, "xp": 70, "heroXp": 80, "gear": "breastplate_shadowsteel" }
        },
        {
            "id": 11,
            "name": "Cleanse the Wraith Den",
            "difficulty": "uncommon",
            "time": 0,
            "enemies": ["wraith_hunter", "wraith_hunter"],
            "rewards": { "gold": 110, "xp": 85, "heroXp": 95, "gear": "helmet_voidforged" }
        },
        {
            "id": 12,
            "name": "Purge the Grave Stalker",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "grave_stalker",
            "rewards": { "gold": 60, "xp": 40, "heroXp": 45, "gear": "solleret_iron" }
        },
        {
            "id": 13,
            "name": "Hunt the Ashen Scout",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "ashen_scout",
            "rewards": { "gold": 55, "xp": 38, "heroXp": 38 }
        },
        {
            "id": 14,
            "name": "Break the Bone Slasher",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "bone_slasher",
            "rewards": { "gold": 58, "xp": 40, "heroXp": 40 }
        },
        {
            "id": 15,
            "name": "Purge the Shadow Bat Swarm",
            "difficulty": "uncommon",
            "time": 0,
            "enemyId": "shadow_bat",
            "rewards": { "gold": 45, "xp": 32, "heroXp": 32 }
        },
        {
            "id": 16,
            "name": "Cleanse the Grave Widow",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "grave_widow",
            "rewards": { "gold": 75, "xp": 55, "heroXp": 60 }
        },
        {
            "id": 17,
            "name": "Hunt the Ashen Hunter",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "ashen_hunter",
            "rewards": { "gold": 80, "xp": 60, "heroXp": 65 }
        },
        {
            "id": 18,
            "name": "Break the Ironbound Enforcer",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "ironbound_enforcer",
            "rewards": { "gold": 85, "xp": 65, "heroXp": 70 }
        },
        {
            "id": 19,
            "name": "Cleanse the Frostfang Spirit",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "frostfang_spirit",
            "rewards": { "gold": 90, "xp": 70, "heroXp": 75 }
        },
        {
            "id": 20,
            "name": "Purge the Void‑Touched Wolf",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "void_touched_wolf",
            "rewards": { "gold": 95, "xp": 75, "heroXp": 80 }
        },
        {
            "id": 21,
            "name": "Break the Bloodthorn Sentinel",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "bloodthorn_sentinel",
            "rewards": { "gold": 100, "xp": 80, "heroXp": 85 }
        },
        {
            "id": 22,
            "name": "Cleanse the Embermaw Behemoth",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "embermaw_behemoth",
            "rewards": { "gold": 110, "xp": 90, "heroXp": 95 }
        },
        {
            "id": 23,
            "name": "Break the Stormcaller Titan",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "stormcaller_titan",
            "rewards": { "gold": 115, "xp": 95, "heroXp": 100 }
        },
        {
            "id": 24,
            "name": "Cleanse the Frostveil Specter",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "frostveil_specter",
            "rewards": { "gold": 120, "xp": 100, "heroXp": 105 }
        },
        {
            "id": 25,
            "name": "Break the Shadowforge Colossus",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "shadowforge_colossus",
            "rewards": { "gold": 130, "xp": 110, "heroXp": 115 }
        },
        {
            "id": 26,
            "name": "Cleanse the Dreadroot Ancient",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "dreadroot_ancient",
            "rewards": { "gold": 140, "xp": 115, "heroXp": 120 }
        },
        {
            "id": 27,
            "name": "Break the Nightmare Hound",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "nightmare_hound",
            "rewards": { "gold": 145, "xp": 120, "heroXp": 125 }
        },
        {
            "id": 28,
            "name": "Cleanse the Spectral Archer",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "spectral_archer",
            "rewards": { "gold": 150, "xp": 125, "heroXp": 130 }
        },
        {
            "id": 29,
            "name": "Break the Ashen Blade Knight",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "ashen_blade_knight",
            "rewards": { "gold": 155, "xp": 130, "heroXp": 135 }
        },
        {
            "id": 30,
            "name": "Cleanse the Void Reaver",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "void_reaver",
            "rewards": { "gold": 160, "xp": 135, "heroXp": 140 }
        },
        {
            "id": 31,
            "name": "Break the Abyssal Warlord",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "abyssal_warlord",
            "rewards": { "gold": 170, "xp": 145, "heroXp": 150 }
        },
        {
            "id": 32,
            "name": "Cleanse the Voidfang Hydra",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "voidfang_hydra",
            "rewards": { "gold": 180, "xp": 150, "heroXp": 155 }
        },
        {
            "id": 33,
            "name": "Break the Frostveil Specter",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "frostveil_specter",
            "rewards": { "gold": 185, "xp": 155, "heroXp": 160 }
        },
        {
            "id": 34,
            "name": "Cleanse the Stormcaller Titan",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "stormcaller_titan",
            "rewards": { "gold": 190, "xp": 160, "heroXp": 165 }
        },
        {
            "id": 35,
            "name": "Break the Embermaw Behemoth",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "embermaw_behemoth",
            "rewards": { "gold": 195, "xp": 165, "heroXp": 170 }
        },
        {
            "id": 36,
            "name": "Cleanse the Shadowforge Colossus",
            "difficulty": "rare",
            "time": 0,
            "enemyId": "shadowforge_colossus",
            "rewards": { "gold": 200, "xp": 170, "heroXp": 175 }
        },
        {
            "id": 37,
            "name": "Break the Stormking Astral",
            "difficulty": "epic",
            "time": 0,
            "enemyId": "stormking_astral",
            "rewards": { "gold": 220, "xp": 190, "heroXp": 200 }
        },
        {
            "id": 38,
            "name": "Cleanse the Dread Knight Eternal",
            "difficulty": "epic",
            "time": 0,
            "enemyId": "dread_knight_eternal",
            "rewards": { "gold": 230, "xp": 200, "heroXp": 210 }
        },
        {
            "id": 39,
            "name": "Break the Shadow Sovereign",
            "difficulty": "epic",
            "time": 0,
            "enemyId": "shadow_sovereign",
            "rewards": { "gold": 240, "xp": 210, "heroXp": 220 }
        },
        {
            "id": 40,
            "name": "Cleanse the Voidborn Leviathan",
            "difficulty": "epic",
            "time": 0,
            "enemyId": "voidborn_leviathan",
            "rewards": { "gold": 250, "xp": 220, "heroXp": 230 }
        },
        {
            "id": 41,
            "name": "Break the Nightmare Pack",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["nightmare_hound", "void_touched_wolf", "shadow_wolf"],
            "rewards": { "gold": 260, "xp": 230, "heroXp": 240 }
        },
        {
            "id": 42,
            "name": "Cleanse the Ashen Vanguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ashen_hunter", "ashen_scout", "ashen_blade_knight"],
            "rewards": { "gold": 270, "xp": 240, "heroXp": 250 }
        },
        {
            "id": 43,
            "name": "Break the Frostbound Legion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostfang_spirit", "frostveil_specter"],
            "rewards": { "gold": 280, "xp": 250, "heroXp": 260 }
        },
        {
            "id": 44,
            "name": "Cleanse the Shadowforge Guardians",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadowforge_colossus", "shadow_stalker"],
            "rewards": { "gold": 290, "xp": 260, "heroXp": 270 }
        },
        {
            "id": 45,
            "name": "Break the Abyssal Triumvirate",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "void_reaver", "voidfang_hydra"],
            "rewards": { "gold": 300, "xp": 270, "heroXp": 280 }
        },
        {
            "id": 46,
            "name": "Cleanse the Stormforged Council",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["stormcaller_titan", "stormking_astral"],
            "rewards": { "gold": 310, "xp": 280, "heroXp": 290 }
        },
        {
            "id": 47,
            "name": "Break the Eternal Vanguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["dread_knight_eternal", "shadow_sovereign"],
            "rewards": { "gold": 320, "xp": 290, "heroXp": 300 }
        },
        {
            "id": 48,
            "name": "Cleanse the Leviathan’s Heralds",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "void_reaver"],
            "rewards": { "gold": 330, "xp": 300, "heroXp": 310 }
        },
        {
            "id": 49,
            "name": "Break the Riftguard Sentinels",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["riftbreaker_tyrant", "shadow_stalker"],
            "rewards": { "gold": 340, "xp": 310, "heroXp": 320 }
        },
        {
            "id": 50,
            "name": "Cleanse the Voidstorm Legion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "stormking_astral", "void_reaver"],
            "rewards": { "gold": 350, "xp": 320, "heroXp": 330 }
        },
        {
            "id": 51,
            "name": "Break the Shadowfang Warpack",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadow_wolf", "void_touched_wolf", "nightmare_hound"],
            "rewards": { "gold": 360, "xp": 330, "heroXp": 340 }
        },
        {
            "id": 52,
            "name": "Cleanse the Gravewatch Legion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["grave_stalker", "grave_widow", "spectral_archer"],
            "rewards": { "gold": 370, "xp": 340, "heroXp": 350 }
        },
        {
            "id": 53,
            "name": "Break the Ashen Warhost",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ashen_scout", "ashen_hunter", "ashen_blade_knight"],
            "rewards": { "gold": 380, "xp": 350, "heroXp": 360 }
        },
        {
            "id": 54,
            "name": "Cleanse the Frostbound Wraiths",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostfang_spirit", "frostveil_specter"],
            "rewards": { "gold": 390, "xp": 360, "heroXp": 370 }
        },
        {
            "id": 55,
            "name": "Break the Shadowforge Elite",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadowforge_colossus", "shadow_stalker"],
            "rewards": { "gold": 400, "xp": 370, "heroXp": 380 }
        },
        {
            "id": 56,
            "name": "Cleanse the Abyssal Frontline",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "void_reaver"],
            "rewards": { "gold": 410, "xp": 380, "heroXp": 390 }
        },
        {
            "id": 57,
            "name": "Break the Hydra’s Brood",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidfang_hydra", "void_reaver"],
            "rewards": { "gold": 420, "xp": 390, "heroXp": 400 }
        },
        {
            "id": 58,
            "name": "Cleanse the Stormforged Vanguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["stormcaller_titan", "stormking_astral"],
            "rewards": { "gold": 430, "xp": 400, "heroXp": 410 }
        },
        {
            "id": 59,
            "name": "Break the Eternal Phalanx",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["dread_knight_eternal", "shadow_sovereign"],
            "rewards": { "gold": 440, "xp": 410, "heroXp": 420 }
        },
        {
            "id": 60,
            "name": "Cleanse the Leviathan’s Chosen",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "abyssal_warlord"],
            "rewards": { "gold": 450, "xp": 420, "heroXp": 430 }
        },
        {
            "id": 61,
            "name": "Break the Rift‑Touched Vanguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["riftbreaker_tyrant", "void_reaver"],
            "rewards": { "gold": 460, "xp": 430, "heroXp": 440 }
        },
        {
            "id": 62,
            "name": "Cleanse the Shadowborn Elite",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadow_stalker", "shadow_wolf"],
            "rewards": { "gold": 470, "xp": 440, "heroXp": 450 }
        },
        {
            "id": 63,
            "name": "Break the Frostveil Dominion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostveil_specter", "frostfang_spirit"],
            "rewards": { "gold": 480, "xp": 450, "heroXp": 460 }
        },
        {
            "id": 64,
            "name": "Cleanse the Ashen Legion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ashen_blade_knight", "ashen_hunter"],
            "rewards": { "gold": 490, "xp": 460, "heroXp": 470 }
        },
        {
            "id": 65,
            "name": "Break the Bloodthorn Warhost",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["bloodthorn_sentinel", "shadow_stalker"],
            "rewards": { "gold": 500, "xp": 470, "heroXp": 480 }
        },
        {
            "id": 66,
            "name": "Cleanse the Ironbound Phalanx",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ironbound_enforcer", "ashen_blade_knight"],
            "rewards": { "gold": 510, "xp": 480, "heroXp": 490 }
        },
        {
            "id": 67,
            "name": "Break the Stormveil Warcallers",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["stormcaller_titan", "stormking_astral"],
            "rewards": { "gold": 520, "xp": 490, "heroXp": 500 }
        },
        {
            "id": 68,
            "name": "Cleanse the Abyssal Heralds",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "voidfang_hydra"],
            "rewards": { "gold": 530, "xp": 500, "heroXp": 510 }
        },
        {
            "id": 69,
            "name": "Break the Eternal Watch",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["dread_knight_eternal", "spectral_archer"],
            "rewards": { "gold": 540, "xp": 510, "heroXp": 520 }
        },
        {
            "id": 70,
            "name": "Cleanse the Leviathan’s Vanguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "void_reaver"],
            "rewards": { "gold": 550, "xp": 520, "heroXp": 530 }
        },
        {
            "id": 71,
            "name": "Break the Shadowforge Dominion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadowforge_colossus", "shadow_stalker"],
            "rewards": { "gold": 560, "xp": 530, "heroXp": 540 }
        },
        {
            "id": 72,
            "name": "Cleanse the Frostbound Court",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostveil_specter", "frostfang_spirit", "spectral_archer"],
            "rewards": { "gold": 570, "xp": 540, "heroXp": 550 }
        },
        {
            "id": 73,
            "name": "Break the Ashen Highguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ashen_blade_knight", "ashen_hunter", "ashen_scout"],
            "rewards": { "gold": 580, "xp": 550, "heroXp": 560 }
        },
        {
            "id": 74,
            "name": "Cleanse the Abyssal Tri‑Legion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "void_reaver", "voidfang_hydra"],
            "rewards": { "gold": 590, "xp": 560, "heroXp": 570 }
        },
        {
            "id": 75,
            "name": "Break the Rift‑Touched Colossus",
            "difficulty": "epic",
            "time": 0,
            "enemyId": "riftbreaker_tyrant",
            "rewards": { "gold": 600, "xp": 570, "heroXp": 580 }
        },
        {
            "id": 76,
            "name": "Cleanse the Shadowborn Warhost",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadow_stalker", "shadow_wolf", "shadow_bat"],
            "rewards": { "gold": 610, "xp": 580, "heroXp": 590 }
        },
        {
            "id": 77,
            "name": "Break the Frostveil Highguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostveil_specter", "frostfang_spirit", "spectral_archer"],
            "rewards": { "gold": 620, "xp": 590, "heroXp": 600 }
        },
        {
            "id": 78,
            "name": "Cleanse the Abyssal Dominion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "void_reaver", "voidfang_hydra"],
            "rewards": { "gold": 630, "xp": 600, "heroXp": 610 }
        },
        {
            "id": 79,
            "name": "Break the Eternal Court",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["dread_knight_eternal", "shadow_sovereign"],
            "rewards": { "gold": 640, "xp": 610, "heroXp": 620 }
        },
        {
            "id": 80,
            "name": "Cleanse the Leviathan’s Wrath",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "abyssal_warlord"],
            "rewards": { "gold": 650, "xp": 620, "heroXp": 630 }
        },
        {
            "id": 81,
            "name": "Break the Rift‑Touched Legion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["riftbreaker_tyrant", "void_reaver"],
            "rewards": { "gold": 660, "xp": 630, "heroXp": 640 }
        },
        {
            "id": 82,
            "name": "Cleanse the Shadowforge Highguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadowforge_colossus", "shadow_stalker"],
            "rewards": { "gold": 670, "xp": 640, "heroXp": 650 }
        },
        {
            "id": 83,
            "name": "Break the Frostbound Sovereigns",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostveil_specter", "frostfang_spirit", "spectral_archer"],
            "rewards": { "gold": 680, "xp": 650, "heroXp": 660 }
        },
        {
            "id": 84,
            "name": "Cleanse the Ashen High Council",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ashen_blade_knight", "ashen_hunter", "ashen_scout"],
            "rewards": { "gold": 690, "xp": 660, "heroXp": 670 }
        },
        {
            "id": 85,
            "name": "Break the Abyssal Tri‑Sovereigns",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "voidfang_hydra", "void_reaver"],
            "rewards": { "gold": 700, "xp": 670, "heroXp": 680 }
        },
        {
            "id": 86,
            "name": "Cleanse the Eternal Dominion",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["dread_knight_eternal", "shadow_sovereign"],
            "rewards": { "gold": 710, "xp": 680, "heroXp": 690 }
        },
        {
            "id": 87,
            "name": "Break the Leviathan’s Royal Guard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "abyssal_warlord"],
            "rewards": { "gold": 720, "xp": 690, "heroXp": 700 }
        },
        {
            "id": 88,
            "name": "Cleanse the Rift‑Touched Highguard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["riftbreaker_tyrant", "void_reaver"],
            "rewards": { "gold": 730, "xp": 700, "heroXp": 710 }
        },
        {
            "id": 89,
            "name": "Break the Shadowforge Sovereigns",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["shadowforge_colossus", "shadow_stalker"],
            "rewards": { "gold": 740, "xp": 710, "heroXp": 720 }
        },
        {
            "id": 90,
            "name": "Cleanse the Frostveil Royal Court",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["frostveil_specter", "frostfang_spirit", "spectral_archer"],
            "rewards": { "gold": 750, "xp": 720, "heroXp": 730 }
        },
        {
            "id": 91,
            "name": "Break the Ashen Sovereign Guard",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["ashen_blade_knight", "ashen_hunter", "ashen_scout"],
            "rewards": { "gold": 760, "xp": 730, "heroXp": 740 }
        },
        {
            "id": 92,
            "name": "Cleanse the Abyssal Royal Court",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["abyssal_warlord", "voidfang_hydra", "void_reaver"],
            "rewards": { "gold": 770, "xp": 740, "heroXp": 750 }
        },
        {
            "id": 93,
            "name": "Break the Eternal Sovereigns",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["dread_knight_eternal", "shadow_sovereign"],
            "rewards": { "gold": 780, "xp": 750, "heroXp": 760 }
        },
        {
            "id": 94,
            "name": "Cleanse the Leviathan’s Crown",
            "difficulty": "epic",
            "time": 0,
            "enemies": ["voidborn_leviathan", "abyssal_warlord"],
            "rewards": { "gold": 790, "xp": 760, "heroXp": 770 }
        },
        {
            "id": 95,
            "name": "Siege of the Shadowmere Champion",
            "difficulty": "legendary",
            "time": 0,
            "enemies": ["shadowmere_champion"],
            "rewards": { "gold": 900, "xp": 850, "heroXp": 900 }
        },
        {
            "id": 96,
            "name": "Confront the Fallen Knight",
            "difficulty": "legendary",
            "time": 0,
            "enemyId": "fallen_knight",
            "rewards": { "gold": 950, "xp": 900, "heroXp": 950 }
        },
        {
            "id": 97,
            "name": "Siege of the Chimera Keep",
            "difficulty": "legendary",
            "time": 0,
            "enemies": ["chimera_raven", "chimera_lion", "chimera_snake"],
            "rewards": {
                "gold": 1000,
                "xp": 950,
                "heroXp": 1000,
                "gear": "conan_the_slayer"
            }
        },
        {
            "id": 98,
            "name": "Trial of the Triforce",
            "difficulty": "legendary",
            "time": 0,
            "enemyId": "ganondorf_demon_king",
            "rewards": {
                "gold": 1100,
                "xp": 1000,
                "heroXp": 1100,
                "gear": "zelda_sword_destiny"
            }
        },
        {
            "id": 99,
            "name": "Wrath of the Riftbreaker",
            "difficulty": "legendary",
            "time": 0,
            "enemyId": "riftbreaker_tyrant",
            "rewards": { "gold": 1200, "xp": 1100, "heroXp": 1200 }
        },
        {
            "id": 100,
            "name": "Final Rift: The Tyrant’s Ascension",
            "difficulty": "legendary",
            "time": 0,
            "enemyId": "riftbreaker_tyrant",
            "rewards": {
                "gold": 1500,
                "xp": 1500,
                "heroXp": 2000,
                "gear": "cloak_void"
            }
        }
    ]
};
