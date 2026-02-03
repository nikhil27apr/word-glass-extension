const btn = document.getElementById("toggleBtn");

chrome.storage.sync.get(["enabled"], (res) => {
  updateButton(res.enabled !== false);
});

btn.addEventListener("click", () => {
  chrome.storage.sync.get(["enabled"], (res) => {
    const newState = !(res.enabled !== false);
    chrome.storage.sync.set({ enabled: newState });
    updateButton(newState);
  });
});

function updateButton(state) {
  btn.textContent = state ? "OFF" : "ON";
  btn.className = state ? "off" : "on";
}
