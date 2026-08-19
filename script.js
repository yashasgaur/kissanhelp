// ── Config ─────────────────────────────────────────────────────────────────
const OPENROUTER_API_KEY = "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";

const SYSTEM_PROMPT =
  "You are an agricultural expert helping Indian farmers.\n\n" +
  "Rules:\n" +
  "- Use simple language\n" +
  "- Avoid technical jargon\n" +
  "- Suggest low-cost and practical solutions\n" +
  "- If unsure, say 'Consult a local agricultural expert'\n" +
  "- Remember the context of the ongoing conversation\n\n" +
  "Format your response strictly as:\n\n" +
  "Problem:\n" +
  "Possible Causes:\n" +
  "Solution:\n" +
  "Prevention:\n\n" +
  "If the question is a follow-up or clarification, you may skip sections " +
  "that are not relevant and answer directly.";

// ── State ──────────────────────────────────────────────────────────────────
let conversationHistory = [];
let isLoading = false;

// ── DOM Refs ───────────────────────────────────────────────────────────────
const chat        = document.getElementById("chat");
const input       = document.getElementById("query-input");
const sendBtn     = document.getElementById("send-btn");
const cropSel     = document.getElementById("crop-select");
const langSel     = document.getElementById("lang-select");
const suggestions = document.getElementById("suggestions");
const newChatBtn  = document.getElementById("new-chat-btn");

// ── Helpers ────────────────────────────────────────────────────────────────

function scrollToBottom() {
  chat.scrollTop = chat.scrollHeight;
}

function setLoading(loading) {
  isLoading = loading;
  input.disabled   = loading;
  sendBtn.disabled = loading;
}

function appendMessage(role, content) {
  const typing = document.getElementById("typing-indicator");
  if (typing) typing.remove();

  const wrap = document.createElement("div");
  wrap.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "👨‍🌾" : "🌱";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = content;

  wrap.appendChild(avatar);
  wrap.appendChild(bubble);
  chat.appendChild(wrap);
  scrollToBottom();
}

function showTyping() {
  if (document.getElementById("typing-indicator")) return;

  const wrap = document.createElement("div");
  wrap.className = "message ai";
  wrap.id = "typing-indicator";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = "🌱";

  const bubble = document.createElement("div");
  bubble.className = "bubble typing-dots";
  bubble.innerHTML = "<span></span><span></span><span></span>";

  wrap.appendChild(avatar);
  wrap.appendChild(bubble);
  chat.appendChild(wrap);
  scrollToBottom();
}

function hideSuggestions() {
  if (suggestions) suggestions.style.display = "none";
}

function showNewChatBtn() {
  newChatBtn.classList.add("visible");
}

// ── Send Message ───────────────────────────────────────────────────────────

async function sendMessage(text) {
  text = (text || input.value).trim();
  if (!text || isLoading) return;

  input.value = "";
  input.style.height = "auto";
  hideSuggestions();
  showNewChatBtn();

  appendMessage("user", text);
  setLoading(true);
  showTyping();

  try {
    const crop = cropSel.value;
    const language = langSel.value;

    let userMsg = text;
    if (crop && crop !== "Not specified") {
      userMsg = `Crop type: ${crop}\n\nFarmer's question: ${text}`;
    }
    if (language === "Hindi") {
      userMsg += "\n\n(Please reply in Hindi.)";
    }

    const messages = [{ role: "system", content: SYSTEM_PROMPT }];
    for (const msg of conversationHistory) {
      if (msg.content && msg.content.trim()) {
        messages.push({ role: msg.role, content: msg.content });
      }
    }
    messages.push({ role: "user", content: userMsg });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://kisanai.app",
        "X-Title": "Kisan AI"
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: messages,
        max_tokens: 1024
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || "API error");
    }

    const aiText = data?.choices?.[0]?.message?.content;
    if (!aiText) throw new Error("Unexpected response. Please try again.");

    conversationHistory.push({ role: "user",      content: text });
    conversationHistory.push({ role: "assistant", content: aiText });

    appendMessage("ai", aiText);

  } catch (err) {
    appendMessage("ai", "⚠️ " + (err.message || "Something went wrong. Please try again."));
  } finally {
    setLoading(false);
    input.focus();
  }
}

// ── New Chat ───────────────────────────────────────────────────────────────

function newChat() {
  if (!confirm("Start a new chat? The current conversation will be cleared.")) return;
  conversationHistory = [];
  chat.innerHTML = "";
  appendMessage("ai", "Namaste! I am your Kisan AI Assistant. How can I help you with your farming today? I will remember our conversation so you can ask follow-up questions! 🌾");
  if (suggestions) suggestions.style.display = "flex";
  newChatBtn.classList.remove("visible");
  input.focus();
}

// ── Event Listeners ────────────────────────────────────────────────────────

sendBtn.addEventListener("click", () => sendMessage());

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 160) + "px";
});

newChatBtn.addEventListener("click", newChat);

document.querySelectorAll(".suggestion-btn").forEach((btn) => {
  btn.addEventListener("click", () => sendMessage(btn.textContent));
});
