const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const multer = require('multer');
const fsSync = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'database.json');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

// Create uploads directory if it doesn't exist
if (!fsSync.existsSync(UPLOADS_DIR)) {
  fsSync.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Use originalname's extension
    cb(null, 'img-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

app.use(cors());
app.use(express.json({ limit: '50mb' })); // Reduced limit since we are not sending base64 anymore
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Upload Route
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
    }
    // Return the relative path to be stored in the database
    res.json({ url: `/uploads/${req.file.filename}` });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Gagal mengunggah file.' });
  }
});

// Helper: read database
async function readDatabase() {
  try {
    const data = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist or error, return default structure
    return { basts: [] };
  }
}

// Helper: write database
async function writeDatabase(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// GET all BAST documents
app.get('/api/bast', async (req, res) => {
  try {
    const db = await readDatabase();
    res.json(db);
  } catch (error) {
    res.status(500).json({ error: 'Gagal membaca data dari server.' });
  }
});

// GET single BAST document by ID
app.get('/api/bast/:id', async (req, res) => {
  try {
    const db = await readDatabase();
    const bast = db.basts.find(b => b.id === req.params.id);
    if (!bast) {
      return res.status(404).json({ error: 'Dokumen BAST tidak ditemukan.' });
    }
    res.json(bast);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil detail dokumen.' });
  }
});

// POST create new BAST document
app.post('/api/bast', async (req, res) => {
  try {
    const db = await readDatabase();
    const newBast = {
      id: 'bast-' + Date.now(),
      createdAt: new Date().toISOString(),
      ...req.body
    };
    db.basts.unshift(newBast); // Add to beginning of list
    await writeDatabase(db);
    res.status(201).json(newBast);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menyimpan dokumen BAST baru.' });
  }
});

// PUT update existing BAST document
app.put('/api/bast/:id', async (req, res) => {
  try {
    const db = await readDatabase();
    const index = db.basts.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Dokumen BAST tidak ditemukan.' });
    }
    const updatedBast = {
      ...db.basts[index],
      ...req.body,
      id: req.params.id // Preserve original ID
    };
    db.basts[index] = updatedBast;
    await writeDatabase(db);
    res.json(updatedBast);
  } catch (error) {
    res.status(500).json({ error: 'Gagal memperbarui dokumen BAST.' });
  }
});

// DELETE remove BAST document
app.delete('/api/bast/:id', async (req, res) => {
  try {
    const db = await readDatabase();
    const initialLength = db.basts.length;
    db.basts = db.basts.filter(b => b.id !== req.params.id);
    if (db.basts.length === initialLength) {
      return res.status(404).json({ error: 'Dokumen BAST tidak ditemukan.' });
    }
    await writeDatabase(db);
    res.json({ success: true, message: 'Dokumen berhasil dihapus.' });
  } catch (error) {
    res.status(500).json({ error: 'Gagal menghapus dokumen.' });
  }
});

// GET Backup database
app.get('/api/backup', async (req, res) => {
  try {
    const db = await readDatabase();
    res.setHeader('Content-disposition', `attachment; filename=backup-bast-${Date.now()}.json`);
    res.setHeader('Content-type', 'application/json');
    res.send(JSON.stringify(db, null, 2));
  } catch (error) {
    res.status(500).json({ error: 'Gagal membuat backup.' });
  }
});

// POST Restore database
app.post('/api/restore', async (req, res) => {
  try {
    if (!req.body || !Array.isArray(req.body.basts)) {
      return res.status(400).json({ error: 'Format data JSON restore tidak valid.' });
    }
    await writeDatabase(req.body);
    res.json({ success: true, message: 'Database berhasil dipulihkan dari backup.' });
  } catch (error) {
    res.status(500).json({ error: 'Gagal memulihkan data dari backup.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
