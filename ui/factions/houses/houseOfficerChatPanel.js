// E:\Shadowskings_1.0\ui\factions\houses\houseOfficerChatPanel.js

console.log("[HouseOfficerChatPanel] Loaded");

(function () {

    const OfficerChatPanel = {
        initialized: false,
        container: null,
        logContainer: null,
        inputBox: null,
        sendBtn: null,

        init() {
            if (this.initialized) return;
            this.initialized = true;

            this.container = document.getElementById("house-officer-chat-panel");
            this.logContainer = document.getElementById("officer-chat-log");
            this.inputBox = document.getElementById("officer-chat-input");
            this.sendBtn = document.getElementById("officer-chat-send");

            this.sendBtn.addEventListener("click", () => this.sendMessage());

            this.refresh();
        },

        sendMessage() {
            const msg = this.inputBox.value.trim();
            if (!msg) return;

            const player = GameEngine.player;
            const role = player.factionRole;

            if (role !== "general" && role !== "officer") {
                console.warn("[OfficerChat] Player is not an officer or general.");
                return;
            }

            HouseChatEngine.addMessage("officer", player.name, msg);

            this.inputBox.value = "";
            this.refresh();
        },

        refresh() {
            const messages = HouseChatEngine.getMessages("officer");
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
        PanelManager.panels["houseOfficerChatPanel"] = OfficerChatPanel;
    }

})();
