console.log("[TreeSystem] Loaded (Radial Outer Band)");

const TreeSystem = {
    trees: [],
    initialized: false,

    pineImg: null,
    foliageImg: null,

    treeCount: 1000, // doubled

    init() {
        if (this.initialized) return;
        this.initialized = true;

        console.log("[TreeSystem] Initializing…");

        this.pineImg = new Image();
        this.pineImg.src = "assets/world/landscape/tree.png";

        this.foliageImg = new Image();
        this.foliageImg.src = "assets/world/landscape/foliage.png";

        this.spawnTreesRadialOuterBand();

        console.log("[TreeSystem] Ready. Trees:", this.trees.length);
    },

    // ---------------------------------------------------------
    // Trees spawn in the grey region:
    //  - radial >= 0.18 (grey starts)
    //  - radial <= 1.00 (outer world)
    // ---------------------------------------------------------
    spawnTreesRadialOuterBand() {
        const W = worldMapState.worldWidth;
        const H = worldMapState.worldHeight;

        if (!W || !H) {
            console.error("[TreeSystem] ERROR: worldWidth/worldHeight missing!");
            return;
        }

        const halfW = W / 2;
        const halfH = H / 2;

        const maxDist = Math.sqrt(halfW * halfW + halfH * halfH);

        const radialMin = 0.18; // pull trees inward to grey region
        const radialMax = 1.00;

        const isLand = (x, y) => tileSystem.getBiomeAt(x, y) !== "water";
        const isShadowmere = (x, y) => tileSystem.getBiomeAt(x, y) === "shadowmere";

        let attempts = 0;
        let placed = 0;
        const maxAttempts = this.treeCount * 60;

        while (placed < this.treeCount && attempts < maxAttempts) {
            attempts++;

            const x = (Math.random() - 0.5) * W;
            const y = (Math.random() - 0.5) * H;

            if (!isLand(x, y)) continue;
            if (isShadowmere(x, y)) continue;

            const dist = Math.sqrt(x * x + y * y);
            const radial = dist / maxDist;

            if (radial < radialMin) continue;
            if (radial > radialMax) continue;

            this.trees.push({
                id: crypto.randomUUID(),
                x,
                y,
                sprite: Math.random() < 0.5 ? "pine" : "foliage"
            });

            placed++;
        }

        console.log("[TreeSystem] spawnTreesRadialOuterBand placed:", placed, "attempts:", attempts);
    },

    // ---------------------------------------------------------
    // Render (Tree size = 750)
    // ---------------------------------------------------------
    render(ctx, cam) {
        if (!this.trees.length) return;

        const size = 750; // half the size
        const half = size / 2;

        for (const t of this.trees) {
            const img = (t.sprite === "pine") ? this.pineImg : this.foliageImg;
            if (!img || !img.complete) continue;

            ctx.drawImage(img, t.x - half, t.y - half, size, size);
        }
    }
};

window.TreeSystem = TreeSystem;
