import cors from 'cors'
import express from 'express'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mammoth from 'mammoth'
import {PDFParse} from 'pdf-parse'
import dotenv from 'dotenv'
import OpenAI from 'openai'

dotenv.config()

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')
const uploadsDir = path.join(projectRoot, 'uploads')
const historyFile = path.join(__dirname, 'chatHistory.json')

fs.mkdirSync(uploadsDir, { recursive: true })

if (!fs.existsSync(historyFile)) {
  fs.writeFileSync(historyFile, '[]')
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-')
    cb(null, `${Date.now()}-${safeName}`)
  },
})

const upload = multer({ storage })
const app = express()
const port = process.env.PORT || 3001

async function extractTextFromFile(filepath){
    const reader = path.extname(filepath).toLowerCase()
    if (reader === '.docx') {
      const result = await mammoth.extractRawText({path: filepath})
      return result.value
    }
    else if (reader === '.txt') {
      const text = fs.readFileSync(filepath, 'utf-8')
      return text
    }
    else if (reader === '.pdf') {
      const dataBuffer = fs.readFileSync(filepath)
      const parser = new PDFParse({ data: dataBuffer })
      const result = await parser.getText()
      await parser.destroy()
      return result.text
    }
    else {
      throw new Error('Unsupported file type.')
    }
}

app.use(cors())
app.use(express.json())


app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'SIRIUS backend is running.' })
})

app.post('/api/upload', upload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file was uploaded.' })
  }

  return res.json({
    message: 'File uploaded successfully.',
    originalName: req.file.originalname,
    storedName: req.file.filename,
    storedPath: req.file.path,
    size: req.file.size,
  })
})

app.get('/api/files/:fileName/text', async (req, res) => {
  try{
    const { fileName } = req.params
    const filePath = path.join(uploadsDir, fileName)
    const text = await extractTextFromFile(filePath)
    return res.json({ text })
  }
  catch(error){
    return res.status(500).json({error: 'Could not read uploads folder. '})
  }
})

app.delete('/api/files/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params
    const filePath = path.join(uploadsDir, fileName)

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found.' })
    }

    await fs.promises.unlink(filePath)

    return res.json({ message: 'File deleted successfully.' })
  } catch (error) {
    return res.status(500).json({ error: 'Could not delete file.' })
  }
})

app.get('/api/files', async (_req, res) => {
  try {
    const files = await fs.promises.readdir(uploadsDir)
    return res.json(files)
  } catch (error) {
    return res.status(500).json({ error: 'Could not read uploads folder.' })
  }
})

app.get('/api/history', async (_req, res) => {
  try {
    const fileContents = await fs.promises.readFile(historyFile, 'utf-8')
    const history = JSON.parse(fileContents)
    return res.json(history)
  } catch (error) {
    return res.status(500).json({ error: 'Could not load chat history.' })
  }
})

app.post('/api/history', async (req, res) => {
  try {
    const { question, messages } = req.body

    if (!question || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Question and messages are required.' })
    }

    const fileContents = await fs.promises.readFile(historyFile, 'utf-8')
    const history = JSON.parse(fileContents)

    history.unshift({ question, messages })

    await fs.promises.writeFile(historyFile, JSON.stringify(history, null, 2))

    return res.json({ message: 'History saved successfully.' })
  } catch (error) {
    return res.status(500).json({ error: 'Could not save chat history.' })
  }
})

app.post('/api/ask', async (req, res) => {
  
  try {

    const { fileName, question } = req.body

    if (!fileName || !question) {
      return res.status(400).json({ error: 'File name and question are required.' })
    }

    const filePath = path.join(uploadsDir, fileName)
    const text = await extractTextFromFile(filePath)
    const response = await openai.responses.create({
      model: 'gpt-4.1-mini',
      input: [
        {
          role: 'system',
          content: 'You are a helpful assistant that answers questions based on the provided document.'
        },
        {
          role: 'user',
          content: `Document content:\n${text}\n\nQuestion: ${question}`
        }
      ]
    })

    return res.json({ answer: response.output_text })
  }
  catch (error) {
    console.error('Error processing the question:', error)
    return res.status(500).json({
      error: error instanceof Error
        ? error.message
        : 'An error occurred while processing the question.'
    })
  }
  
})

app.listen(port, () => {
  console.log(`SIRIUS backend listening on http://localhost:${port}`)
})
