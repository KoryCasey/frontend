// ============================================================
// SHADOWSKINGS — ARCANE UNLOCK HELPER
// Connects researchTree unlocks to ArcaneData abilities.
// ============================================================

window.ArcaneUnlocks = {

    // researchState = player.research (from save)
    isUnlocked(researchState, abilityId) {

        if (!researchState) return false;

        // SPELLS (Tier 1–2)
        if (researchState[`spell.${abilityId}.unlock`] === 1) return true;

        // WORLD SPELLS (Tier 3)
        if (researchState[`worldSpell.${abilityId}.unlock`] === 1) return true;

        // SUMMONS (Tier 4)
        if (researchState[`summon.${abilityId}.unlock`] === 1) return true;

        // BASIC abilities (always unlocked)
        return true;
    }
};
