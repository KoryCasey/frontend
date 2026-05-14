PanelManager.registerPanel("factionChatPanel", {
    panelId: "faction-chat-panel",
    htmlPath: "ui/communication/html/factionChatPanel.html",

    async onShow() {

        // --- SaveSystem Ready Delay ---
        if (typeof SaveSystem === "undefined") {
            console.warn("[FactionChat] SaveSystem not ready, retrying...");
            setTimeout(() => this.onShow(), 100);
            return;
        }

        this.cacheDom();
        this.bindEvents();
        this.loadMessages();
    },

    cacheDom() {
        this.messagesEl = document.getElementById("factionChatMessages");
        this.inputEl = document.getElementById("factionChatInput");
        this.sendBtn = document.getElementById("factionChatSendBtn");
        this.closeBtn = document.getElementById("factionChatCloseBtn");
    },

    bindEvents() {
        this.sendBtn.addEventListener("click", () => this.sendMessage());
        this.inputEl.addEventListener("keypress", e => {
            if (e.key === "Enter") this.sendMessage();
        });

        this.closeBtn.addEventListener("click", () => {
            PanelManager.closePopup("factionChatPanel");
        });
    },

    loadMessages() {
        const messages = SaveSystem.load("factionChatMessages") || [];
        this.renderMessages(messages);
    },

    renderMessages(messages) {
        this.messagesEl.innerHTML = "";

        messages.forEach(msg => {
            const div = document.createElement("div");
            div.classList.add("chat-message");
            div.textContent = `${msg.sender}: ${msg.text}`;
            this.messagesEl.appendChild(div);
        });

        this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    },

    sendMessage() {
        const text = this.inputEl.value.trim();
        if (!text) return;

        const player = SaveSystem.load("player") || { name: "Unknown" };

        const newMessage = {
            sender: player.name,
            text,
            timestamp: Date.now()
        };

        const messages = SaveSystem.load("factionChatMessages") || [];
        messages.push(newMessage);
        SaveSystem.save("factionChatMessages", messages);

        this.inputEl.value = "";
        this.renderMessages(messages);
    }
});
