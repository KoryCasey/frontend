// ===============================================
// SHADOWSKINGS — MAP INPUT HANDLER
// ===============================================

console.log("[inputHandler] Loaded");

const inputHandler = {
    canvas: null,
    isDragging: false,
    lastX: 0,
    lastY: 0,

    init(canvas) {
        this.canvas = canvas;

        // DRAG CAMERA
        canvas.addEventListener("mousedown", (e) => {
            this.isDragging = true;
            this.lastX = e.clientX;
            this.lastY = e.clientY;
        });

        window.addEventListener("mouseup", () => {
            this.isDragging = false;
        });

        window.addEventListener("mousemove", (e) => {
            if (!this.isDragging) return;

            const dx = e.clientX - this.lastX;
            const dy = e.clientY - this.lastY;

            const cam = worldMapState.camera;

            cam.x -= dx / cam.zoom;
            cam.y -= dy / cam.zoom;

            this.lastX = e.clientX;
            this.lastY = e.clientY;
        });

        // ZOOM
        canvas.addEventListener("wheel", (e) => {
            e.preventDefault();

            const cam = worldMapState.camera;
            const zoomSpeed = 0.1;

            cam.zoom += (e.deltaY < 0 ? zoomSpeed : -zoomSpeed);
            cam.zoom = Math.max(cam.minZoom, Math.min(cam.maxZoom, cam.zoom));
        });

        // CLICK HANDLER (single-click)
        canvas.addEventListener("click", (e) => this.onClick(e));

        // DOUBLE-CLICK HANDLER
        canvas.addEventListener("dblclick", (e) => this.onDoubleClick(e));

        console.log("[inputHandler] Initialized");
    },

    // ------------------------------------------------------------
    // SINGLE CLICK — PLAYER CLOSE / SEAT SELECT / STASH SELECT / CLEAR
    // ------------------------------------------------------------
    onClick(e) {
        // Ignore if part of a double-click
        if (e.detail > 1) return;

        const { worldX, worldY } = this._getWorldCoords(e);

        // PLAYER MARKER — SINGLE CLICK CLOSE
        if (window.playerState &&
            typeof window.playerState.worldX === "number" &&
            typeof window.playerState.worldY === "number") {

            const px = window.playerState.worldX;
            const py = window.playerState.worldY;

            const dx = worldX - px;
            const dy = worldY - py;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 60) {
                Overlay.close();
                return;
            }
        }

        // SEAT SELECT
        const seat = seatPlacement.getSeatAt(worldX, worldY);
        if (seat) {
            seat.worldX = worldX;
            seat.worldY = worldY;

            mapSelection.current = seat;

            if (window.MapActionBar) {
                MapActionBar.setSelection(seat);
            }

            return;
        }

        // STASH SELECT
        const stash = StashSystem.getStashAt(worldX, worldY);
        if (stash) {
            mapSelection.current = {
                kind: "stash",
                seatId: stash.id,
                worldX: stash.x,
                worldY: stash.y,
                isStash: true
            };

            if (window.MapActionBar) {
                MapActionBar.setSelection(mapSelection.current);
            }

            return;
        }

        // EMPTY CLICK → CLEAR SELECTION
        mapSelection.clear();
    },

    // ------------------------------------------------------------
    // DOUBLE CLICK — PLAYER CLOSE / SEAT LOAD / TILE LOAD
    // ------------------------------------------------------------
    onDoubleClick(e) {
        const { worldX, worldY } = this._getWorldCoords(e);

        // 1) DOUBLE-CLICK ON PLAYER MARKER → CLOSE MAP
        if (window.playerState &&
            typeof window.playerState.worldX === "number" &&
            typeof window.playerState.worldY === "number") {

            const px = window.playerState.worldX;
            const py = window.playerState.worldY;

            const dx = worldX - px;
            const dy = worldY - py;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 60) {
                Overlay.close();
                return;
            }
        }

        // 2) DOUBLE-CLICK ON SEAT → LOAD SEAT COORDS
        const seat = seatPlacement.getSeatAt(worldX, worldY);
        if (seat) {
            seat.worldX = worldX;
            seat.worldY = worldY;

            mapSelection.current = seat;

            if (window.MapActionBar) {
                MapActionBar.setSelection(seat);
            }

            return;
        }

        // 3) DOUBLE-CLICK ON TILE → LOAD TILE COORDS
        const selection = {
            kind: "tile",
            worldX,
            worldY
        };

        mapSelection.current = selection;

        if (window.MapActionBar) {
            MapActionBar.setSelection(selection);
        }
    },

    _getWorldCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const cam = worldMapState.camera;

        return {
            worldX: cam.x + (x - this.canvas.width / 2) / cam.zoom,
            worldY: cam.y + (y - this.canvas.height / 2) / cam.zoom
        };
    }
};

window.inputHandler = inputHandler;
