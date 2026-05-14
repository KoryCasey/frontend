// E:\Shadowskings_1.0\ui\factions\houses\houseChatPanel.js

console.log("[HouseChatPanel] Loaded");

(function () {

    const HouseChatPanel = {
        initialized: false,
        container: null,
        logContainer: null,
        inputBox: null,
        sendBtn: null,

        init() {
            if (this.initialized) return;
            this.initialized = true;

            this.container = document.getElementById("house-chat-panel");
            this.logContainer = document.getElementById("house-chat-log");
            this.inputBox = document.getElementById("house-chat-input");
            this.sendBtn = document.getElementById("house-chat-send");

            this.sendBtn.addEventListener("click", () => this.sendMessage());

            this.refresh();
        },

        sendMessage() {
            const msg = this.inputBox.value.trim();
            if (!msg) return;

            const playerName = GameEngine.player.name || "Unknown";

            HouseChatEngine.addMessage("house", playerName, msg);

            this.inputBox.value = "";
            this.refresh();
        },

        refresh() {
            const messages = HouseChatEngine.getMessages("house");
            this.logContainer.innerHTML = "";

            messages.forEach(m => {
                const row = document.createElement("div");
                row.className = "chat-row";

                row.innerHTML = `
                    <span class="chat-time">[${m.time}]</span>
                    <span class="chat-player">${m.player}:</span>
                    <span class="chat-message">${m.message}</span>
                `;

                this.logContainer.appendChild(row);
            });

            this.logContainer.scrollTop = this.logContainer.scrollHeight;
        }
    };

    if (window.PanelManager && PanelManager.panels) {
        PanelManager.panels["houseChatPanel"] = HouseChatPanel;
    }

})();
