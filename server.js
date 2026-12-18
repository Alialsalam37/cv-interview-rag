import express from "express"
import { chunkText } from "./chunker.js"
import { searchChunks } from "./search.js"


const app = express()
const PORT = 3000
app.use(express.json())

let cvChunks = []

app.post("/upload-cv", (req,res) => {
    const cv = req.body.text 
    if(!cv){
        return res.status(400).json({ error: "text not found" })
    }
    cvChunks= chunkText(cv)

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

app.listen(PORT , () => {
    console.log(`Server is running on ${PORT} port`)
} )