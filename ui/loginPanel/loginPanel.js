console.log(">>> loginPanel.js loaded");

window.loginPanel = {

    init() {
        console.log("LoginPanel initialized");

        // ============================================================
        // DEV MODE AUTO-LOGIN (LOCAL ONLY)
        // ============================================================
        if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
            console.warn("DEV MODE ACTIVE: Auto-login enabled (local only)");

            if (!GameEngine.state.player) {
                GameEngine.state.player = {};
            }

            // Dev tester identity
            GameEngine.state.player.name = "DevTester";
            GameEngine.state.player.createdAt = Date.now();

            // Always give the 3 heroes
            GameEngine.state.player.heroes = ["ardyn", "kael", "uncrowned"];

            // Force new player state for race selection
            GameEngine.state.player.race = null;

            GameEngine.state.player.resources = {
                gold: 0,
                wood: 0,
                stone: 0,
                food: 0
            };

            GameEngine.state.player.coords = { x: 0, y: 0 };

            // Fake token so race panel doesn't block clicks
            localStorage.setItem("sk_token", "dev-token");

            // Go straight to race selection
            PanelManager.show("raceSelectionPanel");
            return;
        }

        // ============================================================
        // NORMAL LOGIN MODE (PRODUCTION)
        // ============================================================
        const idInput     = document.getElementById("login-identifier");
        const passInput   = document.getElementById("login-password");
        const loginButton = document.getElementById("loginButton");
        const errorBox    = document.getElementById("login-error");
        const createBtn   = document.getElementById("goToCreateAccount");

        if (!idInput || !passInput || !loginButton) {
            console.error("LoginPanel: Missing login fields in HTML");
            return;
        }

        // ------------------------------------------------------------
        // LOGIN → BACKEND AUTH
        // ------------------------------------------------------------
        loginButton.addEventListener("click", async () => {
            const emailOrUsername = idInput.value.trim();
            const password        = passInput.value.trim();

            errorBox.textContent = "";

            if (!emailOrUsername || !password) {
                errorBox.textContent = "Please enter both fields.";
                return;
            }

            try {
                const res = await fetch("https://api.shadowskings.com/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ emailOrUsername, password })
                });

                const data = await res.json();

                if (!res.ok) {
                    errorBox.textContent = data.message || "Login failed.";
                    return;
                }

                // Save token
                localStorage.setItem("sk_token", data.token);

                // Ensure player object exists
                if (!GameEngine.state.player) {
                    GameEngine.state.player = {};
                }

                GameEngine.state.player.name = emailOrUsername;

                // Always assign the 3 heroes
                GameEngine.state.player.heroes = ["ardyn", "kael", "uncrowned"];

                // ------------------------------------------------------------
                // LOAD PLAYER PROFILE (resources, coords, etc.)
                // ------------------------------------------------------------
                const profileRes = await fetch("https://api.shadowskings.com/player/get", {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${data.token}` }
                });

                const profileData = await profileRes.json();

                if (!profileRes.ok) {
                    console.error("Profile fetch failed:", profileData);
                    errorBox.textContent = "Unable to load profile.";
                    return;
                }

                // No profile → go to race selection
                if (!profileData || profileData.player === null) {
                    console.log("No player profile found → race selection");
                    PanelManager.show("raceSelectionPanel");
                    return;
                }

                // Profile exists → load into game
                console.log("Player profile found:", profileData);

                if (GameEngine.loadPlayerFromServer) {
                    GameEngine.loadPlayerFromServer(profileData);
                } else {
                    console.warn("GameEngine.loadPlayerFromServer missing.");
                }

            } catch (err) {
                console.error("Login error:", err);
                errorBox.textContent = "Server unreachable.";
            }
        });

        // ------------------------------------------------------------
        // CREATE ACCOUNT BUTTON
        // ------------------------------------------------------------
        createBtn.addEventListener("click", () => {
            PanelManager.show("createAccountPanel");
        });
    }
};
