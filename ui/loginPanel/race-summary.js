export async function getRaceSummary(raceName) {
    const data = await fetch(`data/races/${raceName}.json`).then(r => r.json());
    return data.summary || "No summary available.";
}
