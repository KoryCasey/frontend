// GearStatCalculator.js
console.log("[GearStatCalculator] Loaded");

// heroBaseStats: { power, defense, health, speed, resistance, attack, magic, ranged, dodge, block, crit }
// gearItems: array of gear objects (each with .stats from gearItems.json)
// modifiers: optional percent modifiers (research/training/sets)
window.calculateFinalStats = function (heroBaseStats, gearItems = [], modifiers = {}) {
  const base = { ...heroBaseStats };

  const finalStats = {
    power: base.power || 0,
    defense: base.defense || 0,
    health: base.health || 0,
    speed: base.speed || 0,
    resistance: base.resistance || 0,
    attack: base.attack || 0,
    magic: base.magic || 0,
    ranged: base.ranged || 0,
    dodge: base.dodge || 0,
    block: base.block || 0,
    crit: base.crit || 0
  };

  const percentMods = {
    power: 0,
    defense: 0,
    health: 0,
    speed: 0,
    resistance: 0,
    attack: 0,
    magic: 0,
    ranged: 0
  };

  // Apply gear stats from gearItems.json format: { stats: { defense: 6, resistance: 4, power: 2, ... } }
  for (const gear of gearItems) {
    if (!gear || !gear.stats) continue;

    for (const stat in gear.stats) {
      const value = gear.stats[stat];

      // Percent stats: e.g. "power_percent": 10
      if (stat.endsWith("_percent")) {
        const key = stat.replace("_percent", "");
        if (percentMods[key] !== undefined) {
          percentMods[key] += value;
        }
        continue;
      }

      // Flat stats: e.g. "defense": 6
      if (finalStats[stat] !== undefined) {
        finalStats[stat] += value;
      }
    }
  }

  // Global percent modifiers (optional)
  const allMods = modifiers || {};
  for (const source of ["research", "training", "sets"]) {
    const src = allMods[source] || {};
    for (const stat in percentMods) {
      if (src[stat]) {
        percentMods[stat] += src[stat];
      }
    }
  }

  // Apply percent modifiers
  for (const stat in percentMods) {
    const pct = percentMods[stat];
    if (pct !== 0) {
      finalStats[stat] = Math.round(finalStats[stat] * (1 + pct / 100));
    }
  }

  return { base, final: finalStats };
};
