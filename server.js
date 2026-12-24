import express from "express"
import { chunkText } from "./chunker.js"
import { searchChunks , searchByEmbedding} from "./search.js"
import { saveChunks, loadChunks } from "./storage.js"
import "dotenv/config"
import { askGemini } from "./gemini.js"
import { getEmbedding } from "./embeddings.js"
import { uploadPdf, extractPdfText } from "./pdf.js"



const app = express()
const PORT = process.env.PORT || 3000
const NO_CV = "No CV uploaded yet. Please upload a CV first."
app.use(express.json())
app.use(express.static("public"))

let cvChunks = await loadChunks()

async function processCv(text) {
  const rawChunks = chunkText(text)
  const newChunks = []
  for (const chunk of rawChunks) {
    const embedding = await getEmbedding(chunk)
    newChunks.push({ chunk, embedding })
  }
  await saveChunks(newChunks)
  // Replace the current CV only once the new one is fully processed.
  cvChunks = newChunks

  return {
    message: "CV uploaded",
    totalChunks: newChunks.length,
    chunks: rawChunks
  }
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", project: "cv-interview-rag"})
})

app.post("/upload-cv", async (req, res) => {
  const cv = req.body?.text
  if (typeof cv !== "string" || !cv.trim()) {
    return res.status(400).json({ error: "text not found" })
  }

  try {
    return res.json(await processCv(cv))
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

app.post("/upload-cv-pdf", uploadPdf, async (req, res) => {
  try {
    const cv = await extractPdfText(req.file.buffer)
    return res.json(await processCv(cv))
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.message })
  }
})

app.post("/ask-cv", async (req, res) => {
  const question = req.body?.question
  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({ error: "question is required" })
  }
  if (cvChunks.length === 0) {
    return res.status(400).json({ error: NO_CV })
  }

  try {
    const queryEmbedding = await getEmbedding(question)
    const matched = searchByEmbedding(cvChunks, queryEmbedding, 3)
    const answer = await askGemini(question, matched)
    return res.json({ question, answer, sources: matched })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

app.post("/search-cv", (req,res) => {
    const query = req.body?.query
    if(typeof query !== "string" || !query.trim()){
        return res.status(400).json({ error: "query is required" })
    }
    if(cvChunks.length === 0){
        return res.status(400).json({ error: NO_CV })
    }

    const resultQ =searchChunks(cvChunks.map((record) => record.chunk), query)
    return res.json({
  query,
  totalChunks: resultQ.length,
  chunks: resultQ
})

})

// Return JSON for unhandled errors instead of Express's HTML page with a stack trace.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error.status || 500
  if (status >= 500) console.error(error)
  res.status(status).json({ error: status < 500 ? error.message : "Internal server error" })
})

app.listen(PORT , () => {
    console.log(`Server is running on ${PORT} port`)
} )