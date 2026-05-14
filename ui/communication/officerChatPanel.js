PanelManager.registerPanel("officerChatPanel", {
    panelId: "officer-chat-panel",
    htmlPath: "ui/communication/html/officerChatPanel.html",

    async onShow() {

        // --- SaveSystem Ready Delay ---
        if (typeof SaveSystem === "undefined") {
            console.warn("[OfficerChat] SaveSystem not ready, retrying...");
            setTimeout(() => this.onShow(), 100);
            return;
        }

        this.cacheDom();
        this.bindEvents();
        this.applyPermissions();
        this.loadMessages();
    },

    cacheDom() {
        this.messagesEl = document.getElementById("officerChatMessages");
        this.inputEl = document.getElementById("officerChatInput");
        this.sendBtn = document.getElementById("officerChatSendBtn");
        this.closeBtn = document.getElementById("officerChatCloseBtn");
        this.noPermEl = document.getElementById("officerChatNoPermission");
        this.inputContainer = document.getElementById("officerChatInputContainer");
    },

    bindEvents() {
        this.sendBtn.addEventListener("click", () => this.sendMessage());
        this.inputEl.addEventListener("keypress", e => {
            if (e.key === "Enter") this.sendMessage();
        });

        this.closeBtn.addEventListener("click", () => {
            PanelManager.closePopup("officerChatPanel");
        });
    },

    applyPermissions() {
        const player = SaveSystem.load("player");
        if (!player) return;

        const allowed = (player.rank === "general" || player.rank === "officer");

        if (!allowed) {
            this.noPermEl.style.display = "block";
            this.messagesEl.style.display = "none";
            this.inputContainer.style.display = "none";
        } else {
            this.noPermEl.style.display = "none";
            this.messagesEl.style.display = "block";
            this.inputContainer.style.display = "flex";
        }
    },

    loadMessages() {
        const messages = SaveSystem.load("officerChatMessages") || [];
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

        const messages = SaveSystem.load("officerChatMessages") || [];
        messages.push(newMessage);
        SaveSystem.save("officerChatMessages", messages);

        this.inputEl.value = "";
        this.renderMessages(messages);
    }
});
