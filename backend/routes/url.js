const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const { createUrl, getUrls, getUrl, updateUrl, deleteUrl } = require('../controllers/urlController');
const { bulkShorten } = require('../controllers/bulkController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Multer configuration for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed.'));
    }
  }
});

// Protect all routes in this router
router.use(protect);

router.post(
  '/create',
  [
    body('originalUrl')
      .notEmpty().withMessage('Original URL is required')
      .trim()
      .customSanitizer(val => {
        if (val && !/^https?:\/\//i.test(val)) {
          return 'http://' + val;
        }
        return val;
      })
      .isURL().withMessage('Please enter a valid URL')
  ],
  validate,
  createUrl
);

router.get('/all', getUrls);

router.post('/bulk', upload.single('file'), bulkShorten);

router.get('/:id', getUrl);

router.put(
  '/:id',
  [
    body('originalUrl')
      .optional()
      .trim()
      .customSanitizer(val => {
        if (val && !/^https?:\/\//i.test(val)) {
          return 'http://' + val;
        }
        return val;
      })
      .isURL().withMessage('Please enter a valid URL')
  ],
  validate,
  updateUrl
);

router.delete('/:id', deleteUrl);

module.exports = router;
