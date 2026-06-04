const { Readable } = require('stream');
const csv = require('csv-parser');
const Url = require('../models/Url');
const { generateShortCode } = require('../utils/codeGenerator');
const { generateQRCodeDataURL } = require('../utils/qrcode');

// Helper to check if code/alias is in use
const isCodeInUse = async (code) => {
  const existingUrl = await Url.findOne({
    $or: [{ shortCode: code }, { customAlias: code }],
  });
  return !!existingUrl;
};

// @desc    Bulk shortener via CSV upload
// @route   POST /api/url/bulk
// @access  Private
exports.bulkShorten = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV file.',
      });
    }

    const results = [];
    const fileStream = Readable.from(req.file.buffer.toString('utf-8'));

    // Parse CSV
    fileStream
      .pipe(csv(['originalUrl', 'customAlias'])) // Specifying headers or using headers from the first row
      .on('data', (data) => {
        // Strip out column header rows or empty spaces
        const originalUrl = (data.originalUrl || '').trim();
        const customAlias = (data.customAlias || '').trim();
        if (originalUrl && originalUrl.toLowerCase() !== 'originalurl') {
          results.push({ originalUrl, customAlias });
        }
      })
      .on('end', async () => {
        const successes = [];
        const failures = [];

        const backendBaseUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;

        for (const row of results) {
          let { originalUrl, customAlias } = row;

          // Validate URL
          let formattedUrl = originalUrl;
          let isValid = false;
          try {
            const urlToCheck = originalUrl.includes('://') 
              ? originalUrl 
              : 'http://' + originalUrl;
            const parsed = new URL(urlToCheck);
            isValid = !!parsed.hostname;
            formattedUrl = urlToCheck;
          } catch (e) {
            isValid = false;
          }

          if (!isValid) {
            failures.push({
              originalUrl,
              customAlias,
              error: 'Invalid original URL format.',
            });
            continue;
          }
          originalUrl = formattedUrl;

          let code;
          if (customAlias) {
            // Validate Alias format
            const aliasRegex = /^[a-zA-Z0-9_-]{3,20}$/;
            if (!aliasRegex.test(customAlias)) {
              failures.push({
                originalUrl,
                customAlias,
                error: 'Alias must be 3-20 alphanumeric characters or hyphens/underscores.',
              });
              continue;
            }

            // Check if alias is in use
            const aliasInUse = await isCodeInUse(customAlias);
            if (aliasInUse) {
              failures.push({
                originalUrl,
                customAlias,
                error: `Custom alias '${customAlias}' is already in use.`,
              });
              continue;
            }
            code = customAlias;
          } else {
            // Generate unique code
            let attempts = 0;
            do {
              code = generateShortCode(6);
              attempts++;
            } while ((await isCodeInUse(code)) && attempts < 5);

            if (attempts >= 5) {
              failures.push({
                originalUrl,
                customAlias,
                error: 'Failed to generate a unique short code.',
              });
              continue;
            }
          }

          try {
            // Create short URL string for QR Code
            const shortUrlString = `${backendBaseUrl}/${code}`;
            const qrCodeUrl = await generateQRCodeDataURL(shortUrlString);

            const newUrl = await Url.create({
              userId: req.user._id,
              originalUrl,
              shortCode: code,
              customAlias: customAlias || undefined,
              qrCodeUrl,
            });

            successes.push({
              originalUrl: newUrl.originalUrl,
              shortCode: newUrl.shortCode,
              shortUrl: shortUrlString,
              customAlias: newUrl.customAlias,
            });
          } catch (createErr) {
            failures.push({
              originalUrl,
              customAlias,
              error: createErr.message || 'Database creation failed.',
            });
          }
        }

        res.status(200).json({
          success: true,
          report: {
            totalProcessed: results.length,
            successCount: successes.length,
            failureCount: failures.length,
            successes,
            failures,
          },
        });
      })
      .on('error', (err) => {
        res.status(500).json({
          success: false,
          message: `Error parsing CSV: ${err.message}`,
        });
      });
  } catch (err) {
    next(err);
  }
};
