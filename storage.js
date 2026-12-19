import fs from "fs/promises"

const FILE_PATH = "./chunks.json"

export async function saveChunks(chunks){
    await fs.writeFile(FILE_PATH, JSON.stringify(chunks, null, 2), "utf-8")
}

export async function loadChunks(){
    try{
        const data = await fs.readFile(FILE_PATH,"utf-8")
        return JSON.parse(data)
    }catch{
        return []
    }
}