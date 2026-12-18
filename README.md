# CV Interview RAG Assistant

A Node.js and Express API for uploading a CV, splitting it into overlapping text chunks, and searching the most relevant chunks using keyword scoring.

## Endpoints
- `POST /upload-cv` — accepts `{ "text": "..." }`, chunks the text with overlap, and stores it in memory.
- `POST /search-cv` — accepts `{ "query": "..." }`, scores and ranks matching chunks.

## Run Locally
1. Run `npm install`
2. Run `node server.js`