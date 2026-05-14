// ===============================================
// SHADOWSKINGS — GLOBAL OVERLAY CONTROLLER
// SAFE LOOP VERSION (NO OVERRIDES, NO STACKING)
// ===============================================

const Overlay = {
    veil: null,
    panel: null,
    closeBtn: null,

    overlayFolders: {
        mapOverlay: "ui/overlays/map"
    },

    init() {
        this.veil = document.createElement("div");
        this.veil.classList.add("overlay-veil");
        this.veil.id = "overlay-veil";

        this.panel = document.createElement("div");
        this.panel.classList.add("overlay-panel");
        this.panel.id = "overlay-panel";

        this.closeBtn = document.createElement("div");
        this.closeBtn.classList.add("overlay-close");
        this.closeBtn.innerHTML = "✕";
        this.closeBtn.addEventListener("click", () => this.close());

        this.panel.appendChild(this.closeBtn);
        this.veil.appendChild(this.panel);
        document.body.appendChild(this.veil);
    },

    // ---------------------------------------------------------
    // OPEN OVERLAY
    // ---------------------------------------------------------
    async open(panelName, onReady) {
        const folder = this.overlayFolders[panelName];
        if (!folder) {
            console.error(`Overlay folder not found for: ${panelName}`);
            return;
        }

        this.panel.classList.remove("overlay-panel--fullscreen");

        const htmlPath = `${folder}/html/${panelName}.html`;
        const htmlRes = await fetch(htmlPath);

        if (!htmlRes.ok) {
            console.error(`Failed to load overlay HTML: ${htmlPath}`);
            return;
        }

        const html = await htmlRes.text();

        this.panel.innerHTML = "";
        this.panel.appendChild(this.closeBtn);
        this.panel.insertAdjacentHTML("beforeend", html);

        // ---------------------------------------------------------
        // MAP OVERLAY
        // ---------------------------------------------------------
        if (panelName === "mapOverlay") {

            // ⭐ FIX: Ensure Arcane is not left open behind the map
            if (window.arcanePanel) {
                arcanePanel.savedCamera = null;
                if (window.PanelManager?.close) {
                    PanelManager.close("arcanePanel");
                } else {
                    PanelManager.open("thronePanel");
                }
            }

            this.panel.classList.add("overlay-panel--fullscreen");

            this.injectCSS("css/overlays/map/mapOverlay.css");

            await this.injectJS("ui/map/worldMapState.js");
            await this.injectJS("ui/map/worldMapLoader.js");
            await this.injectJS("ui/map/tileSystem.js");
            await this.injectJS("ui/map/seatPlacement.js");
            await this.injectJS("ui/map/mapEngine.js");

            await this.injectJS("ui/render/worldRenderer.js");
            await this.injectJS("ui/render/tileRenderer.js");
            await this.injectJS("ui/render/entityRenderer.js");

            await this.injectJS(`${folder}/mapOverlay.js`);
            await this.injectJS(`${folder}/inputHandler.js`);
            await this.injectJS(`${folder}/tooltip.js`);
            await this.injectJS(`${folder}/selection.js`);
            await this.injectJS(`${folder}/MapActionBar.js`);

            console.log("[Overlay] Loaded map overlay system");

            // ---------------------------------------------------------
            // FRESH CANVAS
            // ---------------------------------------------------------
            const oldCanvas = document.getElementById("map-canvas");
            if (oldCanvas) oldCanvas.remove();

            const canvas = document.createElement("canvas");
            canvas.id = "map-canvas";
            this.panel.appendChild(canvas);

            canvas.width = this.panel.clientWidth;
            canvas.height = this.panel.clientHeight;

            if (window.mapEngine?.reset) mapEngine.reset();
            mapEngine.init(canvas);

            // ---------------------------------------------------------
            // ⭐ FINAL FIX — ALWAYS CENTER CAMERA ON PLAYER
            // ---------------------------------------------------------
            const cam = worldMapState.camera;
            const p = worldMapState.player;

            cam.x = p.worldX;
            cam.y = p.worldY;
            cam.zoom = 0.25;   // Best-looking zoom level

            if (window.inputHandler) inputHandler.init(canvas);

            console.log("[Overlay] Map canvas initialized (fresh, full re-init)");

            // ---------------------------------------------------------
            // SAFE LOOP
            // ---------------------------------------------------------
            let loopActive = true;

            const loop = () => {
                if (!loopActive) return;
                mapEngine.update(16);
                mapEngine.render();
                requestAnimationFrame(loop);
            };

            requestAnimationFrame(loop);

            const stopLoop = () => {
                loopActive = false;
                this.panel.removeEventListener("overlay-hide", stopLoop);
            };

            this.panel.addEventListener("overlay-hide", stopLoop);
        }

        // ---------------------------------------------------------
        // NON-MAP OVERLAYS
        // ---------------------------------------------------------
        else {
            const jsPath = `${folder}/${panelName}.js`;
            await this.injectJS(jsPath);
        }

        // ---------------------------------------------------------
        // LIFECYCLE HOOK
        // ---------------------------------------------------------
        if (window[panelName] && typeof window[panelName].onShow === "function") {
            window[panelName].onShow();

            // Player placement AFTER world exists
            if (panelName === "mapOverlay") {
                if (window.PlayerPlacementEngine && GameEngine.state.player) {
                    PlayerPlacementEngine.init(GameEngine.state.player);
                }

                // ⭐ CRITICAL HOOK POINT
                if (window.StashSystem) {
                    StashSystem.init();
                }
            }
        }

        if (typeof onReady === "function") onReady();

        this.veil.classList.add("active");
        this.panel.classList.add("active");
    },

    // ---------------------------------------------------------
    // CLOSE OVERLAY
    // ---------------------------------------------------------
    close() {
        this.veil.classList.remove("active");
        this.panel.classList.remove("active");
        this.panel.classList.remove("overlay-panel--fullscreen");

        const evt = new Event("overlay-hide");
        this.panel.dispatchEvent(evt);

        const active = this.getActiveOverlayName();
        if (active && window[active] && typeof window[active].onHide === "function") {
            window[active].onHide();
        }
    },

    getActiveOverlayName() {
        return Object.keys(this.overlayFolders).find(name =>
            this.panel.innerHTML.includes(name)
        );
    },

    injectCSS(path) {
        if (document.querySelector(`link[href="${path}"]`)) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = path;
        document.head.appendChild(link);
    },

    async injectJS(path) {
        if (document.querySelector(`script[src="${path}"]`)) return;
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = path;
            script.onload = resolve;
            document.body.appendChild(script);
        });
    }
};

window.Overlay = Overlay;
