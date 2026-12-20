export async function getEmbedding(text) {
    const apiKey = process.env.GEMINI_API_KEY
    if(!apiKey){
        throw new Error("GEMINI_API_KEY is missing in .env")
    }

    const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent",
            {
                method:"POST",
                headers: {
                    "Content-Type":"application/json",
                    "x-goog-api-key":apiKey
                },
                body: JSON.stringify({
                    content: {parts:[{text}]}
                })
            }
    )

    const data = await response.json()
    if(!response.ok){
        throw new Error(data.error?.message || "Embedding request failed ")
    }

    return data.embedding.values
    
}

export function cosineSimilarity(vecA, vecB){
    let dot = 0
    let normA = 0
    let normB = 0 

    for (let i=0 ; i< vecA.length; i++){
        dot += vecA[i] * vecB[i]
        normA += vecA[i] * vecA[i]
        normB += vecB[i] * vecB[i]
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}