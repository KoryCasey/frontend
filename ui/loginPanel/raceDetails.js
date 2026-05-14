export async function getRaceDetails(raceName) {
    return fetch(`data/races/${raceName}.json`).then(r => r.json());
}
