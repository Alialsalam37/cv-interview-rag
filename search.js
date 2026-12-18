export function searchChunks(chunks, query, topK = 3) {
  const words = query.toLowerCase().trim().split(" ").filter(Boolean)

  const scored = chunks.map((chunk) => {
    const lowerChunk = chunk.toLowerCase()
    let score = 0

    for (const word of words) {
      if (lowerChunk.includes(word)) {
        score += 1
      }
    }

    return { chunk, score }
  })

  const matched = scored.filter((item) => item.score > 0)
  const sorted = matched.sort((a, b) => b.score - a.score)

  return sorted.slice(0, topK)
}