const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const checkoutController = require('../controllers/checkoutController');

// Multer para comprovativo (imagens + PDF)
const VOLUME_MOUNT_PATH = process.env.VOLUME_MOUNT_PATH || path.join(__dirname, '..', 'data');
const COMPROVATIVO_PATH = path.join(VOLUME_MOUNT_PATH, 'comprovativos');
if (!fs.existsSync(COMPROVATIVO_PATH)) fs.mkdirSync(COMPROVATIVO_PATH, { recursive: true });

const comprovantivoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, COMPROVATIVO_PATH),
  filename: (req, file, cb) => {
    const orderId = req.body.orderId || 'desconhecido';
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `comprovativo-${orderId}-${Date.now()}${ext}`);
  },
});

const uploadComprovativo = multer({
  storage: comprovantivoStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|pdf/;
    const ok = allowed.test(file.mimetype) || allowed.test(path.extname(file.originalname).toLowerCase());
    ok ? cb(null, true) : cb(new Error('Apenas imagens ou PDF são permitidos.'), false);
  },
});

// Checkout sem autenticação obrigatória (guest checkout)
router.post('/add', checkoutController.handleCheckout);

// Upload de comprovativo de transferência
router.post('/comprovativo', uploadComprovativo.single('comprovativo'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Nenhum ficheiro enviado.' });
  res.json({ success: true, filename: req.file.filename });
});

module.exports = router;
