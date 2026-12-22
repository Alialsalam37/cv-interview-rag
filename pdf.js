import multer from "multer"
import { extractText } from "unpdf"

const MAX_PDF_SIZE = 5 * 1024 * 1024
const MAX_TEXT_LENGTH = 50_000
const INVALID_PDF = "Only valid PDF files are accepted"

function badRequest(message) {
  return Object.assign(new Error(message), { status: 400 })
}

// Memory storage keeps uploads out of the project folder.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (file.originalname.toLowerCase().endsWith(".pdf")) {
      cb(null, true)
    } else {
      cb(badRequest(INVALID_PDF))
    }
  }
}).single("cv")

export function uploadPdf(req, res, next) {
  upload(req, res, (error) => {
    if (error?.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "PDF must be 5MB or smaller" })
    }
    if (error) {
      return res.status(400).json({ error: error.message })
    }
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" })
    }
    next()
  })
}

export async function extractPdfText(buffer) {
  // The signature may be preceded by a few stray bytes, so search the first 1KB.
  if (!buffer.subarray(0, 1024).includes("%PDF-")) {
    throw badRequest(INVALID_PDF)
  }

  let text
  try {
    const result = await extractText(new Uint8Array(buffer), { mergePages: true })
    text = result.text.trim()
  } catch {
    throw badRequest("Could not read this PDF. It may be corrupted or password-protected.")
  }

  if (!text) {
    throw badRequest("No text found in this PDF. Scanned or image-only PDFs are not supported.")
  }
  if (text.length > MAX_TEXT_LENGTH) {
    throw badRequest("PDF text is too long. The limit is 50,000 characters.")
  }
  return text
}
