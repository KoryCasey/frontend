// ============================================================
// FILE: E:\Shadowskings_1.0\ui\arcane\ArcaneBalance.js
// SHADOWSKINGS — ARCANE BALANCE HELPERS (MANA COST)
// ============================================================

window.ArcaneBalance = {

    // caster: { race, intellect, will, research: { [spellId]: level } }
    getManaCost(spell, caster) {
        if (!spell) return 0;

        const base = spell.baseCost || 20;

        const raceData = ArcaneData.raceMagic[caster?.race] || { spellPower: 1.0 };
        const raceMod = raceData.spellPower || 1.0;

        const intellect = caster?.intellect ?? 10;
        const will = caster?.will ?? 10;
        const statPower = intellect + will;
        const statMod = 1 + (statPower - 20) * 0.02; // tweakable

        const researchLevel = caster?.research?.[spell.id] ?? 0;
        const researchMod = 1 - Math.min(researchLevel * 0.03, 0.5); // up to -50%

        const cost = base * raceMod * statMod * researchMod;
        return Math.max(1, Math.round(cost));
    }
};
