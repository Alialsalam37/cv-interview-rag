export async function askGemini(question, matchedChunks){
    const apiKey = process.env.GEMINI_API_KEY 
    if(!apiKey){
        throw new Error("GEMINI_API_KEY is missing in .env")
    }

    const context = matchedChunks 
    .map((item,index) => `chunk ${index+1}:\n${item.chunk}`)
    .join("\n\n")

    const prompt = `You are a helpful CV and interview assistant.
Answer the question using ONLY the CV excerpts below.
If the information is not in the CV excerpts, say clearly that it is not mentioned in the CV.
CV Excerpts:
${context}
Question: ${question}`

    const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method:"POST",
                headers:{
                    "Content-Type":"application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [{ parts: [{text: prompt}]}]
                })
            }
    )

    const data = await response.json()
    if(!response.ok){
        throw new Error(data.error?.message || "Gemini API request failed")
    }

    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No answer returned."
}