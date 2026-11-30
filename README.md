# TECHORA

A technology storefront built with semantic HTML, vanilla JavaScript, Tailwind CSS, and Vite.

## Local development

Install the front-end dependencies with npm install.

Start the Flask backend from the separate TECHORA_Backend folder in one terminal:

    .\.venv\Scripts\Activate.ps1
    python server.py

Then start the front end from this repository in another terminal:

    npm run dev

Vite proxies /api requests to http://127.0.0.1:5001 by default. Set TECHORA_API_URL if the local backend uses a different address. The assistant calls POST /api/ai/chat on Flask; its OpenRouter key and fixed model ID belong in the backend .env, never in this repository's front-end environment.

## Deploy to Vercel

Build the static front end with npm run build; the output directory is dist. Configure VITE_API_BASE_URL in the Vercel project to the deployed Flask backend's base URL, and configure the backend's FRONTEND_ORIGINS with the deployed front-end origin. Add OpenRouter credentials only to the backend's environment variables.

Keep .env files and API keys out of Git.

## Build

    npm run build
    npm run preview

The home page is src/index.html. Shared interface pieces live in src/components, and local images are grouped under public/images.
