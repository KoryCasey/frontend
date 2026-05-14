// ===============================================
// SHADOWSKINGS — MAP ENGINE (GUARANTEED RE-INIT VERSION)
// ===============================================

console.log("[mapEngine] Loaded");

const mapEngine = {
    canvas: null,
    ctx: null,
    isInitialized: false,
    _loopRunning: false,

    glide: {
        active: false,
        startX: 0,
        startY: 0,
        startZoom: 1,
        targetX: 0,
        targetY: 0,
        targetZoom: 1,
        time: 0,
        duration: 150
    },

    // ============================================================
    // HARD RESET — ALWAYS RUNS BEFORE INIT
    // ============================================================
    reset() {
        this.isInitialized = false;
        this._loopRunning = false;

        this.canvas = null;
        this.ctx = null;

        this.glide.active = false;
        this.glide.time = 0;

        if (window.MapUnits?.reset) MapUnits.reset();
        if (window.worldMapRefresh?.reset) worldMapRefresh.reset();
    },

    // ============================================================
    // INITIALIZE ENGINE — ALWAYS RUNS
    // ============================================================
    init(canvasElement) {
        this.reset();

        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext("2d");

        this.attachClickHandler();

        worldMapLoader.loadWorldData().then(() => {

            if (window.MapUnits?.init) MapUnits.init();
            if (!window.ArcaneFX) window.ArcaneFX = { update() {}, renderInside() {} };
            if (window.worldMapRefresh?.init) worldMapRefresh.init();
            if (window.worldRenderer?.init) worldRenderer.init();

            this.isInitialized = true;
            console.log("[mapEngine] FULL INIT COMPLETE");

            this.start(); // ⭐ ALWAYS START LOOP AFTER INIT
        });
    },

    // ============================================================
    // START LOOP — GUARANTEED
    // ============================================================
    start() {
        if (this._loopRunning) return;
        this._loopRunning = true;

        const loop = () => {
            if (!this._loopRunning) return;

            this.update(16);
            this.render();

            requestAnimationFrame(loop);
        };

        requestAnimationFrame(loop);
    },

    stop() {
        this._loopRunning = false;
    },

    // ============================================================
    // CAMERA TELEPORT / CENTER
    // ============================================================
    glideTo(worldX, worldY) {
        const cam = worldMapState.camera;
        const canvas = this.canvas;

        if (window.MapActionBar?.clear) MapActionBar.clear();

        const targetZoom = 0.25;
        const screenOffset = (canvas.height * 0.00) / targetZoom;

        this.glide.active = true;
        this.glide.time = 0;

        this.glide.startX = cam.x;
        this.glide.startY = cam.y;
        this.glide.startZoom = cam.zoom;

        this.glide.targetX = worldX;
        this.glide.targetY = worldY - screenOffset;
        this.glide.targetZoom = targetZoom;
    },

    centerOn(worldX, worldY) {
        this.glideTo(worldX, worldY);
    },

    // ============================================================
    // UPDATE LOOP
    // ============================================================
    update(deltaTime) {
        if (!this.isInitialized) return;

        const cam = worldMapState.camera;

        if (this.glide.active) {
            this.glide.time += deltaTime;

            const t = Math.min(this.glide.time / this.glide.duration, 1);
            const ease = 1 - Math.pow(1 - t, 3);

            cam.x = this.glide.startX + (this.glide.targetX - this.glide.startX) * ease;
            cam.y = this.glide.startY + (this.glide.targetY - this.glide.startY) * ease;
            cam.zoom = this.glide.startZoom + (this.glide.targetZoom - this.glide.startZoom) * ease;

            if (t >= 1) {
                cam.zoom = this.glide.targetZoom;
                this.glide.active = false;
            }
        }

        worldMapState.update(deltaTime);
        tileSystem?.updateVisibleTiles?.(this.canvas, worldMapState);
        MapUnits?.update?.(deltaTime);
        ArcaneFX?.update?.();
    },

    // ============================================================
    // RENDER LOOP
    // ============================================================
    render() {
        if (!this.isInitialized) return;

        if (window.worldRenderer?.render) {
            worldRenderer.render();
        }

        MapUnits?.render?.(this.ctx, worldMapState.camera);
    },

    // ============================================================
    // CLICK HANDLER
    // ============================================================
    attachClickHandler() {
        this.canvas.addEventListener("click", (evt) => {
            if (!this.isInitialized) return;

            const rect = this.canvas.getBoundingClientRect();
            const x = evt.clientX - rect.left;
            const y = evt.clientY - rect.top;

            const cam = worldMapState.camera;
            const worldX = cam.x + (x - this.canvas.width / 2) / cam.zoom;
            const worldY = cam.y + (y - this.canvas.height / 2) / cam.zoom;

            const seat = seatPlacement.getSeatAt(worldX, worldY);
            if (!seat) return;

            console.log("[mapEngine] Seat clicked:", seat.id);

            SeatPanel.show({
                seatTypeName: seat.typeName || "",
                owner: seat.owner || null,
                heroes: seat.heroes || [],
                troops: seat.troops || []
            });
        });
    }
};

window.mapEngine = mapEngine;
