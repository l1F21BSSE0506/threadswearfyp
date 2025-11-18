const express = require('express')
const multer = require('multer')
const fs = require('fs')
const path = require('path')

const router = express.Router()

const dest = path.join(__dirname, '..', '..', 'uploads')
if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dest),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`
    cb(null, name)
  }
})

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Login required' })
  next()
}

const upload = multer({ storage })

// Upload media for chat messages
router.post('/chat', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file' })
  const url = `/uploads/${req.file.filename}`
  res.json({ url })
})

module.exports = router