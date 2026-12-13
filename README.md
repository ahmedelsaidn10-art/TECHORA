# TECHORA — Bilingual Tech Storefront

## Project Overview

TECHORA is a storefront for consumer technology, in Arabic and English. Products, favorites, reviews and the AI shopping assistant are served by a Flask REST API over MySQL; the front end is a Vite multi-page build in plain JavaScript with Tailwind CSS.

## Features

- A catalog with keyword search, category, brand and price filters, sorting and pagination.
- Product pages with image galleries, specifications, prices in USD and EGP, and customer reviews.
- A comparison page that puts selected products side by side on the attributes that differ.
- Favorites and reviews tied to a verified account.
- An AI shopping assistant that answers questions about the catalog. The browser calls the Flask API, which calls OpenRouter, so the key never reaches the client.
- A full Arabic and English interface with separate translation modules per page, including right-to-left layout.

## Technologies Used

| Layer | Technology |
| --- | --- |
| Front end | HTML5, CSS3, JavaScript ES modules, Tailwind CSS 4, Vite 8 |
| Back end | Python, Flask, SQLAlchemy, Flask-Migrate, PyMySQL |
| Database | MySQL locally, TiDB Cloud in production |
| Authentication | JWT in an HttpOnly cookie, email OTP verification |
| AI | OpenRouter chat completions, called from the backend only |

## Screenshots

![TECHORA home page](https://res.cloudinary.com/dvjdwxxv/image/upload/v1797116787/portfolio/projects/covers/uq7zfebq29fzg5nx86jt.png)

![TECHORA catalog with search, category, brand and price filters](https://res.cloudinary.com/dvjdwxxv/image/upload/v1797116789/portfolio/projects/gallery/ctjr4dy1criuekuoselt.png)

## Live Demo

- Web app: https://techora-snowy.vercel.app
- API health check: https://techora-api1.vercel.app/api/v1/health
- Backend repository: [TECHORA_Backend](https://github.com/ahmedelsaidn10-art/TECHORA_Backend)

## Installation and Setup

Prerequisites: Node.js 20 or newer, Python 3.12, and a running MySQL server.

Backend, from the [TECHORA_Backend](https://github.com/ahmedelsaidn10-art/TECHORA_Backend) repository:

```bash
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python server.py
```

Create the `techora_db` database first, and set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` if you want the assistant. Without them the rest of the store works and only the chat endpoint reports that it is not configured. The API listens on port 5001.

Front end, in this repository:

```bash
npm install
npm run dev
```

Vite proxies `/api` to `http://127.0.0.1:5001`; set `TECHORA_API_URL` if your backend runs elsewhere. For a deployed build, set `VITE_API_BASE_URL` to the API origin.

## Project Structure

```
.
├── src/
│   ├── index.html, products.html, product-details.html
│   ├── comparison.html, favorites.html
│   ├── login.html, register.html, otp.html
│   ├── components/    navbar, footer, product card, comparison, favorites, AI chat
│   ├── css/           Tailwind entry and styles
│   └── js/
│       ├── pages/         one module per page
│       ├── services/      API, auth, products, favorites, reviews, comparison
│       ├── data/translations/   Arabic and English strings per page
│       └── utils/         language switching, loading, storage, validation
├── public/
├── vercel.json
└── vite.config.js    Vite root is src/, output goes to dist/
```

## Author

**Ahmed Elsayed** — Full-Stack Web Developer

- Portfolio: https://ahmed-portfolio-alpha-dusky.vercel.app
- GitHub: https://github.com/ahmedelsaidn10-art
