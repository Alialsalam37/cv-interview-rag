export function chunkText(text, chunkSize = 300, overlap= 50){
    const cleanText = text.trim()
    const chunks = []
    const step = chunkSize - overlap 

    for (let i = 0; i < cleanText.length; i += step) {
    const chunk = cleanText.slice(i, i + chunkSize).trim();
    if (chunk) {
      chunks.push(chunk);
    }
    if (i + chunkSize >= cleanText.length) {
      break;
    }
    }

    return chunks
}