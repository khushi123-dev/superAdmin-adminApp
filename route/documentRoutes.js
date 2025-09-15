const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const documentController = require('../controller/documentController');
const authMiddleware = require('../middleware/auth');
const { validate, uploadDocumentSchema } = require('../middleware/validation');

router.post('/:employee_id',authMiddleware,upload.single('document'),validate(uploadDocumentSchema),documentController.uploadDocument);

module.exports = router;
