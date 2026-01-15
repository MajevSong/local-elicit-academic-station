import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Enable CORS
app.use(cors());
// Increase body size limits for large PDF text extractions (up to 50MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Ensure assets directory exists
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir);
}

// Serve static files from assets
app.use('/assets', express.static(assetsDir));

// Multer config for specific storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, assetsDir);
    },
    filename: (req, file, cb) => {
        // Use original name but sanitize
        const sanitized = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        cb(null, sanitized);
    }
});

const upload = multer({ storage });

// Upload Endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    res.json({
        message: 'File uploaded successfully',
        filename: req.file.filename,
        path: `/assets/${req.file.filename}`,
        fullPath: path.join(assetsDir, req.file.filename)
    });
});

// Delete Endpoint
app.delete('/api/delete/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(assetsDir, filename);

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.json({ message: 'File deleted' });
    } else {
        res.status(404).json({ error: 'File not found' });
    }
});

// List Endpoint
app.get('/api/files', (req, res) => {
    fs.readdir(assetsDir, (err, files) => {
        if (err) {
            return res.status(500).json({ error: 'Could not list files' });
        }
        res.json(files);
    });
});

// Save Text Endpoint
app.post('/api/save-text', express.json(), (req, res) => {
    const { filename, content } = req.body;

    if (!filename || !content) {
        return res.status(400).json({ error: 'Filename and content required' });
    }

    const sanitized = filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const txtFilename = sanitized.replace(/\.pdf$/i, '.txt');
    const filePath = path.join(assetsDir, txtFilename);

    try {
        fs.writeFileSync(filePath, content, 'utf8');
        res.json({
            message: 'Text file saved',
            filename: txtFilename,
            path: `/assets/${txtFilename}`
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save text file' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Assets serving at http://localhost:${PORT}/assets`);
});
