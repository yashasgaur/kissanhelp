# Kisan AI — Farmer Assistant (KissanHelp)

Live demo: https://kissanhelp.netlify.app/

## Overview
Kisan AI (KissanHelp) is a static, client-side chatbot UI prototype that helps Indian farmers by generating practical agricultural advice via a conversational AI backend. The project is intended as a college assignment or prototype and demonstrates a minimal chat interface, crop/language selectors, and integration with an external chat completions API.

## Features
- Chat-style conversation UI with suggestion chips and typing indicator
- Crop selector to include crop context in queries
- Language selector (English / Hindi) to request responses in Hindi when selected
- Client-side conversation history kept in memory during the browser session

## Tech stack
- Languages: HTML, CSS, JavaScript
- Architecture: Static single-page application (served from any static host)
- External service: OpenRouter.ai chat completions API

## Repository structure
```
index.html      # Single-page UI (chat interface and elements)
style.css       # Visual styles and responsive layout
script.js       # Client-side logic; builds chat payload & calls OpenRouter API
README.md       # Project documentation (this file)
```

## How it works (high level)
- The UI collects user input, selected crop, and selected language.
- `script.js` composes a conversation payload that includes a fixed system prompt and recent messages, then sends it to OpenRouter's chat completions endpoint.
- The API response is appended to the chat and saved in an in-memory conversation array for the session.

Key code locations
- `script.js` — SYSTEM_PROMPT constant and `sendMessage()` function perform payload construction and API call.
- `index.html` — UI elements referenced by `script.js` (`#query-input`, `#send-btn`, `#crop-select`, `#lang-select`, `#suggestions`).
- `style.css` — full styling and responsive rules.

## Run locally
1. Clone the repository

   git clone https://github.com/yashasgaur/kissanhelp.git
   cd kissanhelp

2. Start a static server (recommended, to avoid file:// fetch restrictions):

- Python 3

  python -m http.server 8000

- Or with Node (http-server)

  npx http-server -c-1 . 8000

3. Open http://localhost:8000 in your browser.

## Security notice (important)
- A secret API key is currently hardcoded in `script.js` (variable `OPENROUTER_API_KEY`). Committing secrets in client-side code is insecure and the key should be considered compromised.

Required actions:
1. Revoke or rotate the exposed OpenRouter API key immediately.
2. Remove the key from the repository history and working tree. Use a new commit that removes the key and replace it with a placeholder.
3. Move API calls to a server-side proxy (recommended). Host the key in environment variables on the server or serverless function; the browser should call the proxy endpoint instead of the OpenRouter API directly.

Minimal proxy pattern (conceptual)
- Server endpoint (e.g., `/api/chat`) accepts POST requests from the client, forwards the payload to OpenRouter using the server-side key, and returns the response to the client.
- The client fetches `/api/chat` instead of `https://openrouter.ai/...`.

## Deployment
- The frontend is a static site and can be deployed to Netlify, Vercel, GitHub Pages, Firebase Hosting, or any static host. The live site is available at: https://kissanhelp.netlify.app/
- If a proxy/backend is added, deploy the server component to a platform supporting Node/Serverless functions (Netlify Functions, Vercel Serverless, Heroku, etc.) and configure its environment variables for the API key.

## Development notes and suggestions
- Replace the hardcoded API key with a secure server-side proxy and store the key in environment variables.
- Persist conversation history to localStorage or a backend datastore to survive page reloads.
- Improve error handling for API rate limits and network failures.
- Add additional languages and localizations for the UI.
- Optionally add basic tests for client-side functions and CI for deployment.

## Known limitations
- API key exposed in client-side code (must be rotated and removed).
- Conversation history is in-memory only and resets on page reload.
- No authentication or per-user storage.

## License
Add a LICENSE file to apply a license (for example: MIT). This repository does not include a license by default.

## Attribution
Author: yashasgaur
External service: OpenRouter.ai
