console.log(">>> createAccountPanel.js loaded");

window.createAccountPanel = {

    init() {
        console.log("CreateAccountPanel initialized");

        const emailInput    = document.getElementById("register-email");
        const userInput     = document.getElementById("register-username");
        const passInput     = document.getElementById("register-password");
        const createButton  = document.getElementById("createAccountButton");
        const backButton    = document.getElementById("backToLogin");
        const errorBox      = document.getElementById("register-error");

        if (!emailInput || !userInput || !passInput || !createButton) {
            console.error("CreateAccountPanel: Missing fields in HTML");
            return;
        }

        // ------------------------------------------------------------
        // CREATE ACCOUNT
        // ------------------------------------------------------------
        createButton.addEventListener("click", async () => {
            const email    = emailInput.value.trim();
            const username = userInput.value.trim();
            const password = passInput.value.trim();

            errorBox.textContent = "";

            if (!email || !username || !password) {
                errorBox.textContent = "All fields are required.";
                return;
            }

            try {
                // REGISTER USER
                const res = await fetch("https://api.shadowskings.com/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, username, password })
                });

                const data = await res.json();

                if (!res.ok) {
                    errorBox.textContent = data.message || "Registration failed.";
                    return;
                }

                console.log("Account created:", data);

                // ------------------------------------------------------------
                // AUTO-LOGIN AFTER REGISTRATION
                // ------------------------------------------------------------
                const loginRes = await fetch("https://api.shadowskings.com/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ emailOrUsername: username, password })
                });

                const loginData = await loginRes.json();

                if (!loginRes.ok) {
                    errorBox.textContent = loginData.message || "Auto-login failed.";
                    return;
                }

                // Save token
                localStorage.setItem("sk_token", loginData.token);

                // Ensure player object exists
                if (!GameEngine.state.player) {
                    GameEngine.state.player = {};
                }

                GameEngine.state.player.name = username;

                // ------------------------------------------------------------
                // NEW ACCOUNT → ALWAYS GO TO RACE SELECTION
                // ------------------------------------------------------------
                PanelManager.show("raceSelectionPanel");

            } catch (err) {
                console.error("Create account error:", err);
                errorBox.textContent = "Server unreachable.";
            }
        });

        // ------------------------------------------------------------
        // BACK TO LOGIN (FIXED)
        // ------------------------------------------------------------
        backButton.addEventListener("click", () => {
            PanelManager.show("loginPanel");   // FIXED NAME
        });
    }
};
