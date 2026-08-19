# Kisan AI — Farmer Assistant (KissanHelp)

Live demo: https://kissanhelp.netlify.app/

## What this is
Kisan AI (KissanHelp) is a lightweight, client-side chatbot UI built to help Indian farmers with practical agricultural advice. It uses a conversational AI (via OpenRouter) to generate responses and provides crop and language selectors, quick suggestion chips, and a simple chat experience — suitable as a college project or prototype.

## Stack
- Languages: HTML, CSS, JavaScript
- Runtime: Static website (browser)
- Notable libraries/services: OpenRouter.ai (chat completions API)

## Project structure
```
index.html      # Single-page UI (chat interface, selectors, suggestions)
style.css       # Styling and responsive layout
script.js       # Client-side JavaScript: UI logic + calls OpenRouter API
README.md       # (this file)
```

## How it works (high level)
- The UI (index.html) presents a chat interface with crop & language selectors, suggestion chips, and an input box.
- script.js builds a conversation payload (it includes a fixed SYSTEM_PROMPT) and sends it to OpenRouter's chat completions endpoint.
- Responses from the API are appended to the chat and the conversation history (in-memory) is preserved during the browser session.

Key files and code pointers:
- `script.js` — Core logic. Look at the `SYSTEM_PROMPT` constant (lines near the top) which guides the assistant, and the `sendMessage()` function which calls `https://openrouter.ai/api/v1/chat/completions`.
- `index.html` — UI markup and elements referenced by the script (`#query-input`, `#send-btn`, `#crop-select`, etc.).
- `style.css` — Styling and layout (responsive rules included).

## Run locally
This is a static site. To run locally:

1. Clone the repository

   git clone https://github.com/yashasgaur/kissanhelp.git
   cd kissanhelp

2. Start a simple static server (recommended; some browsers block fetch from file://):

- Python 3

  python -m http.server 8000

- Or with Node (http-server)

  npx http-server -c-1 . 8000

3. Open http://localhost:8000 in your browser.

Notes:
- The app makes cross-origin requests to OpenRouter from the browser. A serverless/backend proxy is strongly recommended for production (see Security section below).

## Environment & Security (IMPORTANT)
- Currently this repository contains a hardcoded API key in `script.js`:
  - `OPENROUTER_API_KEY` (line 2 of script.js) is present in the client code. This is insecure: any committed/published key can be used by others.
- Recommended steps:
  1. Immediately revoke/rotate the exposed key in your OpenRouter dashboard.
  2. Remove the key from `script.js` and never commit secrets to git.
  3. Move API calls to a server-side endpoint (Node/Express, serverless function on Netlify/Vercel) which reads the key from environment variables. The browser should call your backend endpoint which then forwards the request to OpenRouter.

Quick example (Node/Express) – conceptual:

- On server (NOT client):
  - Read OPENROUTER_API_KEY from environment (.env or platform secret).
  - Expose an endpoint `/api/chat` that forwards the chat payload to OpenRouter and returns the response to the client.

- On client:
  - Change fetch target from `https://openrouter.ai/...` to `/api/chat`.

## How to deploy
- Netlify: Since this is static, you can deploy by connecting the GitHub repository to Netlify or using drag & drop of the build folder. The live site is already hosted at: https://kissanhelp.netlify.app/
- Other static hosts: GitHub Pages, Vercel (static), Firebase Hosting, or any web server.

If you add a server-side proxy (recommended), deploy the backend to any Node-capable host, or use Netlify Functions / Vercel Serverless functions.

## Development notes & places to extend (good for a college project)
- Replace the hardcoded API key with a server-side proxy using environment variables.
- Persist conversationHistory to localStorage or a small backend so that sessions survive page reloads.
- Add user authentication (optional) if you want per-user histories.
- Improve internationalization (more languages, translations of UI strings).
- Provide offline fallbacks or cached FAQ for common issues.
- Add input validation and better error handling for API rate limits / network errors.

## Known issues / caveats
- The current implementation stores API key in client-side code (dangerous) — rotate the key now.
- The app keeps conversation in-memory; reload will reset the chat.
- The SYSTEM_PROMPT is strict and formats responses using headings (Problem / Possible Causes / Solution / Prevention). That is intentionally present to guide the assistant.

## Suggested next steps (short-term)
1. Revoke the exposed OpenRouter key and create a new one.
2. Implement a backend proxy (example: Netlify Function) and move the key to environment variables.
3. Store conversations in localStorage or a simple DB for persistence.
4. Add tests / validation for message payloads and API error responses.

## Credits
- Built by yashasgaur — college project.
- Uses OpenRouter.ai for chat completions.

## License
You can choose a license for your project. If you want a permissive license, add an MIT LICENSE file. Example text (add LICENSE file) is recommended.

---

If you'd like, I can:
- Remove the API key from the repository and replace the client call with a placeholder while you set up a secure proxy.
- Add a sample serverless function (Netlify/Vercel) and instructions to wire it up.

