# CV Interview RAG Assistant

A full-stack Node.js and Express RAG (Retrieval-Augmented Generation) web app that lets users upload a CV, split it into overlapping chunks, generate vector embeddings with Gemini, and answer interview questions grounded in the CV with similarity scores and sources.

## Features
- Overlapping text chunking (`chunker.js`)
- Semantic search using Gemini Embeddings (`gemini-embedding-001`) and Cosine Similarity (`embeddings.js`, `search.js`)
- Grounded interview answers using `gemini-3.5-flash-lite` (`gemini.js`)
- Persistent local JSON vector storage (`storage.js`)
- Clean browser UI displaying answers, retrieved sources, and similarity scores (`public/index.html`)

## Endpoints
- `POST /upload-cv` — chunks the CV text, generates embeddings, and saves them to `chunks.json`.
- `POST /upload-cv-pdf` — accepts a PDF (multipart field `cv`, max 5MB), extracts its text, and processes it the same way. Scanned or image-only PDFs are not supported (no OCR).
- `POST /ask-cv` — embeds the question, retrieves top matching CV chunks, and returns a grounded Gemini answer with sources.

## Run Locally
1. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`
2. Run `npm install`
3. Run `node server.js`
4. Open `http://localhost:3000` in your browser