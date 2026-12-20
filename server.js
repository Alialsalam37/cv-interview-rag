import express from "express"
import { chunkText } from "./chunker.js"
import { searchChunks , searchByEmbedding} from "./search.js"
import { saveChunks, loadChunks } from "./storage.js"
import "dotenv/config"
import { askGemini } from "./gemini.js"
import { getEmbedding } from "./embeddings.js"



const app = express()
const PORT = 3000
app.use(express.json())
app.use(express.static("public"))

let cvChunks = await loadChunks()

app.post("/upload-cv", async (req, res) => {
  const cv = req.body.text
  if (!cv) {
    return res.status(400).json({ error: "text not found" })
  }

  try {
    const rawChunks = chunkText(cv)
    cvChunks = []
    for (const chunk of rawChunks) {
      const embedding = await getEmbedding(chunk)
      cvChunks.push({ chunk, embedding })
    }
    await saveChunks(cvChunks)

    return res.json({
      message: "CV uploaded",
      totalChunks: cvChunks.length,
      chunks: rawChunks
    })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

app.post("/ask-cv", async (req, res) => {
  const question = req.body.question
  if (!question || cvChunks.length === 0) {
    return res.status(400).json({ error: "question not found or cvChunks is empty" })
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
    const query = req.body.query 
    if(!query || cvChunks.length === 0){
        return res.status(400).json({ error: "query not found or cvChunks is empty" })
    }

    const resultQ =searchChunks(cvChunks, query)
    return res.json({
  query,
  totalChunks: resultQ.length,
  chunks: resultQ
})

})


app.listen(PORT , () => {
    console.log(`Server is running on ${PORT} port`)
} )