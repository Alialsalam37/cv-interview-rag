import express from "express"
import { chunkText } from "./chunker.js"
import { searchChunks } from "./search.js"
import { saveChunks, loadChunks } from "./storage.js"
import "dotenv/config"
import { askGemini } from "./gemini.js"



const app = express()
const PORT = 3000
app.use(express.json())
app.use(express.static("public"))

let cvChunks = await loadChunks()

app.post("/upload-cv", async(req,res) => {
    const cv = req.body.text 
    if(!cv){
        return res.status(400).json({ error: "text not found" })
    }
    cvChunks= chunkText(cv)
    await saveChunks(cvChunks)

    return res.json({
  message: "CV uploaded",
  totalChunks: cvChunks.length,
  chunks: cvChunks
})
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

app.post("/ask-cv", async(req,res) => {
    const question = req.body.question
    if(!question || cvChunks.length===0){
        return res.status(400).json({error:"question not found or cvChunks is empty"})
    }

    const matched = searchChunks(cvChunks, question)
    if(matched.length===0){
        return res.json({
            question,
            answer : "no matching information found in the cv.",
            sources: []
        })
    }

    try{
        const answer = await askGemini(question, matched)
        return res.json({question, answer, sources: matched})
    }catch(error){
        return res.status(500).json({error:error.message})
    }
})


app.listen(PORT , () => {
    console.log(`Server is running on ${PORT} port`)
} )