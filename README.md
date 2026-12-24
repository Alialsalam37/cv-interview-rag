# CV Interview RAG Assistant

## Live Demo
https://cv-interview-rag.onrender.com/

A full-stack Node.js and Express RAG (Retrieval-Augmented Generation) web app that lets users upload a CV, split it into overlapping chunks, generate vector embeddings with Gemini, and answer interview questions grounded in the CV with similarity scores and sources.

## Features
- Overlapping text chunking (`chunker.js`)
- Semantic search using Gemini Embeddings (`gemini-embedding-001`) and Cosine Similarity (`embeddings.js`, `search.js`)
- Grounded interview answers using `gemini-3.5-flash-lite` (`gemini.js`)
- Persistent local JSON vector storage (`storage.js`)
- Clean browser UI displaying answers, retrieved sources, and similarity scores (`public/index.html`)

## Endpoints
- `GET /health` — returns `{ "status": "ok" }` for health checks.
- `POST /upload-cv` — chunks the CV text, generates embeddings, and saves them to `chunks.json`.
- `POST /upload-cv-pdf` — accepts a PDF (multipart field `cv`, max 5MB), extracts its text, and processes it the same way. Scanned or image-only PDFs are not supported (no OCR).
- `POST /ask-cv` — embeds the question, retrieves top matching CV chunks, and returns a grounded Gemini answer with sources.

## Run Locally
1. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`
2. Run `npm install`
3. Run `node server.js`
4. Open `http://localhost:3000` in your browser

## Deploy on Render
Create a Web Service from this repository with these settings:
- Build command: `npm ci`
- Start command: `npm start`
- Health check path: `/health`
- Environment variable: `GEMINI_API_KEY` (Render sets `PORT` itself)

Uploaded CVs are stored in `chunks.json` on the server's local disk. Without a persistent disk, Render erases it on every redeploy, restart, or free-tier spin-down, and the CV must be uploaded again.

The app has no login and holds one CV at a time, so anyone with the URL can replace it or ask about it. Avoid uploading sensitive CVs to a public deployment.