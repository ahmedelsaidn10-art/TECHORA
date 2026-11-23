# TECHORA

A technology discovery storefront built with semantic HTML, vanilla JavaScript, Tailwind CSS, and Vite.

## Setup

```bash
npm install
```

To enable the TECHORA assistant, copy `.env.example` to `.env`, add your Groq API key as `GROQ_API_KEY`, then run:

```bash
npm run dev
```

The development command starts Vite and the local Node chat backend. The backend sends the conversation and TECHORA's local product catalog to Groq. The browser never receives the API key.

## Deploy to Vercel

Push the project to GitHub and import that repository in Vercel. The project builds with `npm run build` and outputs the site to `dist`. The chat endpoint is a Vercel Function at `/api/chat`.

Add `GROQ_API_KEY` to the Vercel project's Environment Variables for the environments you use, then redeploy. Keep `.env` local; do not commit it to GitHub.

## Build

```bash
npm run build
npm run preview
```

The home page is `src/index.html`. Shared interface pieces live in `src/components`, and product/category content lives in `src/js/data/products.data.js`. Local images are grouped under `public/images`.
