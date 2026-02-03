let enabled = true;

// Load toggle state
chrome.storage.sync.get(["enabled"], (res) => {
  enabled = res.enabled !== false;
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    enabled = changes.enabled.newValue;
  }
});

document.addEventListener("dblclick", async (e) => {
  if (!enabled) return;

  const word = window.getSelection().toString().trim();
  if (!word || word.includes(" ")) return;

  removePopup();

  const data = await fetchDefinition(word);
  showPopup(word, data, e.pageX, e.pageY);
});

async function fetchDefinition(word) {
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    const json = await res.json();

    const meaningObj = json[0]?.meanings[0];
    const defObj = meaningObj?.definitions[0];

    const definition = defObj?.definition || "No definition found.";
    let example = defObj?.example;

    // If example missing → generate using AI
    if (!example) {
      example = await generateExample(word, definition);
    }

    return { definition, example };
  } catch {
    return {
      definition: "Unable to fetch definition.",
      example: ""
    };
  }
}

async function generateExample(word, definition) {
  try {
    const prompt = `Give a very short and simple English sentence using the word "${word}". Meaning: ${definition}`;

    const res = await fetch(
      "https://api-inference.huggingface.co/models/google/flan-t5-small",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: prompt })
      }
    );

    const data = await res.json();
    return data[0]?.generated_text || "Example not available.";
  } catch {
    return "Example not available.";
  }
}



function showPopup(word, data, x, y) {
  const popup = document.createElement("div");
  popup.id = "word-glass-popup";

  popup.innerHTML = `
    <strong>${word}</strong>
    <p><b>Meaning:</b> ${data.definition}</p>
    <p><b>Example:</b> ${data.example}</p>
  `;

  popup.style.top = `${y + 10}px`;
  popup.style.left = `${x + 10}px`;

  document.body.appendChild(popup);
}

function removePopup() {
  const old = document.getElementById("word-glass-popup");
  if (old) old.remove();
}

document.addEventListener("click", removePopup);
