export function showConfirm(message, onConfirm) {
    const panel = document.createElement("div");
    panel.className = "confirm-overlay";

    panel.innerHTML = `
        <div class="confirm-box">
            <div class="confirm-message">${message}</div>
            <div class="confirm-actions">
                <button id="confirm-yes">Confirm</button>
                <button id="confirm-no">Cancel</button>
            </div>
        </div>
    `;

    document.body.appendChild(panel);

    document.getElementById("confirm-yes").onclick = () => {
        panel.remove();
        onConfirm();
    };

    document.getElementById("confirm-no").onclick = () => {
        panel.remove();
    };
}
