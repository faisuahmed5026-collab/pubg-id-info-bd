const form = document.querySelector("#searchForm");
const idInput = document.querySelector("#playerId");
const button = document.querySelector("#searchButton");
const message = document.querySelector("#message");
const result = document.querySelector("#result");
document.querySelector("#year").textContent = new Date().getFullYear();

function setMessage(text, type="") {
  message.textContent = text;
  message.className = `message ${type}`;
}
function safe(value, fallback="Not available") {
  return value === undefined || value === null || value === "" ? fallback : String(value);
}
function renderPlayer(player, demo=false) {
  const fields = [
    ["PLAYER LEVEL", safe(player.level)],
    ["CURRENT RANK", safe(player.rank)],
    ["REGION", safe(player.region)],
    ["CLAN", safe(player.clan)],
    ["COLLECTION", safe(player.collection)],
    ["SEASON", safe(player.season)]
  ];
  result.innerHTML = `
    <article class="profile-card">
      <div class="profile-top">
        <div class="avatar">${safe(player.name,"P").slice(0,1).toUpperCase()}</div>
        <div class="player-name"><h2>${escapeHtml(safe(player.name,"Unknown Player"))}</h2><p>UID · ${escapeHtml(safe(player.id))}</p></div>
        <span class="region">${escapeHtml(safe(player.region,"GLOBAL"))}</span>
        ${demo ? '<span class="demo-tag">DEMO</span>' : ""}
      </div>
      <div class="stats">${fields.map(([label,value])=>`<div class="stat"><small>${label}</small><strong>${escapeHtml(value)}</strong></div>`).join("")}</div>
      <div class="details">
        <div class="detail">Profile status: <b>${demo ? "Illustrative demo" : "Provider response"}</b></div>
        <div class="detail">Last updated: <b>${escapeHtml(safe(player.updatedAt,"Not supplied"))}</b></div>
      </div>
      <div class="result-note">${demo ? "This is fictional sample content for design preview. It is not linked to a real PUBG account." : "Only fields returned by the configured authorized provider are displayed."}</div>
    </article>`;
  result.classList.remove("hidden");
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  const id = idInput.value.trim();
  if (!/^\d{6,15}$/.test(id)) {
    result.classList.add("hidden");
    setMessage("Please enter a numeric Player ID with 6–15 digits.", "error");
    return;
  }
  button.disabled = true;
  button.querySelector("span").textContent = "SEARCHING...";
  result.classList.add("hidden");
  setMessage("Checking available profile data…");
  try {
    const response = await fetch(`/api/player/${encodeURIComponent(id)}`);
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.message || "Player information is not available.");
    renderPlayer(data.player, Boolean(data.demo));
    setMessage(data.demo ? "Demo profile loaded. This is sample data only." : "Player profile loaded.", data.demo ? "" : "success");
  } catch (error) {
    setMessage(error.message || "Lookup failed. Please try again later.", "error");
  } finally {
    button.disabled = false;
    button.querySelector("span").textContent = "SEARCH PLAYER";
  }
});