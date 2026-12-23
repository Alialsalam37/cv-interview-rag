import fs from "fs/promises"

const FILE_PATH = "./chunks.json"

export async function saveChunks(chunks){
    await fs.writeFile(FILE_PATH, JSON.stringify(chunks, null, 2), "utf-8")
}

export async function loadChunks(){
    try{
        const data = await fs.readFile(FILE_PATH,"utf-8")
        const chunks = JSON.parse(data)
        if(!Array.isArray(chunks)){
            throw new Error("expected a list of chunks")
        }
        return chunks
    }catch(error){
        // A missing file is normal: no CV has been uploaded yet.
        if(error.code !== "ENOENT"){
            console.warn(`Ignoring ${FILE_PATH}: ${error.message}`)
        }
        return []
    }
}