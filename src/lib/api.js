const API_BASE = import.meta.env.VITE_API_BASE || "";
const STORAGE_KEY = "herometal-quotes";

export async function submitQuote(payload) {
  const quote = {
    ...payload,
    id: `HM-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    status: "Шинэ"
  };

  try {
    const response = await fetch(`${API_BASE}/api/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(quote)
    });
    if (response.ok) return response.json();
  } catch {
    // Static Netlify uploads still keep a local quote history for the admin preview.
  }

  const stored = readLocalQuotes();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([quote, ...stored]));
  return quote;
}

export async function getQuotes() {
  try {
    const response = await fetch(`${API_BASE}/api/quotes`);
    if (response.ok) return response.json();
  } catch {
    return readLocalQuotes();
  }
  return readLocalQuotes();
}

function readLocalQuotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}
