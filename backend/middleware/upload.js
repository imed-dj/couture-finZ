const multer = require('multer');
const path = require('path');
const os = require('os');
const fs = require('fs');

// Determine if running from pkg snapshot or not
const isSnapshot = __dirname.includes('snapshot');

// Define upload directory (overrideable via env)
const uploadDir = process.env.UPLOAD_DIR || (
    isSnapshot
        ? path.join(os.homedir(), 'AppData', 'Roaming', 'SalleDesJeux', 'uploads')
        : path.join(__dirname, '../uploads')
);

// Ensure the upload directory exists
fs.mkdirSync(uploadDir, { recursive: true });

// Configure multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

module.exports = upload;
module.exports.uploadDir = uploadDir; // Export path to use in server.js
