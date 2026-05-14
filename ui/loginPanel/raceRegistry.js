// ===============================
// RACE REGISTRY — CLEAN RESTORE
// Classic Shadowskings behavior + Troop Generator Integration
// ===============================

import { getRaceDetails } from "./raceDetails.js";
import { getRaceSummary } from "./race-summary.js";

// Troop generator (global from raceTroops.js)
const TroopGen = window.RaceTroopGenerator;

let selectedRace = null;

// ============================================================
// Load all race JSON files listed in raceDetails.json
// ============================================================
export async function loadRaces() {
    const list = await fetch("data/races/raceDetails.json").then(r => r.json());
    const grid = document.getElementById("race-grid");

    grid.innerHTML = ""; // clean reset

    for (const race of list.races) {
        const card = await createRaceCard(race);
        grid.appendChild(card);
    }
}

// ============================================================
// Build a single race card
// ============================================================
async function createRaceCard(raceName) {
    const details = await getRaceDetails(raceName);
    const summary = await getRaceSummary(raceName);

    const card = document.createElement("div");
    card.classList.add("race-card");
    card.dataset.race = raceName;

    card.innerHTML = `
        <img src="assets/portraits/races/${details.portrait}" alt="${raceName}">
        <h2>${details.displayName}</h2>
        <p>${summary}</p>
    `;

    card.addEventListener("click", () => selectRace(card));

    return card;
}

// ============================================================
// Handle selection visuals + state
// ============================================================
function selectRace(card) {
    document.querySelectorAll(".race-card").forEach(c => c.classList.remove("selected"));
    card.classList.add("selected");
    selectedRace = card.dataset.race;
}

// ============================================================
// Confirm button → return selected race
// ============================================================
export function setupConfirmButton() {
    const btn = document.getElementById("confirm-race-btn");

    btn.addEventListener("click", async () => {
        if (!selectedRace) return;

        // Load full race JSON
        const raceData = await fetch(`data/races/${selectedRace}.json`).then(r => r.json());

        // Load identity/abilities/traits
        const raceDetails = await getRaceDetails(selectedRace);

        // Generate troops for this race
        let generatedTroops = {};
        if (TroopGen && TroopGen.generateTroopsForRace) {
            generatedTroops = TroopGen.generateTroopsForRace(selectedRace, raceDetails);
        }

        // Attach troops to race object
        raceData.troops = generatedTroops;

        // Dispatch event with full race object
        window.dispatchEvent(new CustomEvent("raceSelected", {
            detail: {
                raceKey: selectedRace,
                raceData: raceData,
                raceDetails: raceDetails
            }
        }));
    });
}

// ============================================================
// Initialize panel
// ============================================================
export async function initRaceSelection() {
    await loadRaces();
    setupConfirmButton();
}
