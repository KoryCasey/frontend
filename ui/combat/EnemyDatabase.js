console.log("[EnemyDatabase] Loaded");

window.EnemyDatabase = {
    _data: {},

    // Load enemies.json from /data/combat/
    async load() {
        try {
            const response = await fetch("/data/combat/enemies.json");
            if (!response.ok) {
                console.error("[EnemyDatabase] Failed to load enemies.json:", response.status);
                return;
            }

            const json = await response.json();

            if (!json || !json.enemies) {
                console.error("[EnemyDatabase] Invalid enemies.json format");
                return;
            }

            // Build lookup table
            json.enemies.forEach(enemy => {
                window.EnemyDatabase._data[enemy.id] = enemy;
            });

            console.log("[EnemyDatabase] Loaded enemies:", Object.keys(window.EnemyDatabase._data).length);

        } catch (err) {
            console.error("[EnemyDatabase] Error loading enemies.json:", err);
        }
    },

    // Return a deep clone for combat
    build(id) {
        const base = window.EnemyDatabase._data[id];
        if (!base) {
            console.error("[EnemyDatabase] Enemy not found:", id);
            return null;
        }
        return JSON.parse(JSON.stringify(base));
    },

    // Direct lookup (no clone)
    get(id) {
        return window.EnemyDatabase._data[id] || null;
    }
};

// Auto‑load on startup
window.addEventListener("DOMContentLoaded", () => {
    window.EnemyDatabase.load();
});
