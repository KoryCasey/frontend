// StatBarRenderer.js
console.log("[StatBarRenderer] Loaded");

window.updateStatBarRow = function (rowEl, baseValue, finalValue) {
  const baseSpan = rowEl.querySelector(".stat-base");
  const finalSpan = rowEl.querySelector(".stat-final");
  const percentSpan = rowEl.querySelector(".stat-percent");
  const fillEl = rowEl.querySelector(".stat-bar-fill");

  if (!fillEl) return;

  baseSpan.textContent = baseValue;
  finalSpan.textContent = finalValue;

  const diff = finalValue - baseValue;
  const pctChange =
    baseValue === 0 && finalValue > 0
      ? "+∞%"
      : baseValue === 0
      ? "+0%"
      : `${diff >= 0 ? "+" : ""}${Math.round((diff / baseValue) * 100)}%`;

  percentSpan.textContent = `(${pctChange})`;

  const maxForScale = Math.max(baseValue, finalValue, 1);
  const fillPercent = (finalValue / maxForScale) * 100;

  fillEl.style.width = `${fillPercent}%`;
};
