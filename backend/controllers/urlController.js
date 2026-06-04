const Url = require('../models/Url');
const Visit = require('../models/Visit');
const { generateShortCode } = require('../utils/codeGenerator');
const { generateQRCodeDataURL } = require('../utils/qrcode');

// Helper to check if a code/alias is already in use
const isCodeInUse = async (code) => {
  const existingUrl = await Url.findOne({
    $or: [{ shortCode: code }, { customAlias: code }],
  });
  return !!existingUrl;
};

// @desc    Create short URL
// @route   POST /api/url/create
// @access  Private
exports.createUrl = async (req, res, next) => {
  try {
    const { originalUrl, customAlias, expiryDate } = req.body;
    const userId = req.user._id;

    let code;
    if (customAlias) {
      // Validate custom alias format (alphanumeric and dashes, 3-20 chars)
      const aliasRegex = /^[a-zA-Z0-9_-]{3,20}$/;
      const reservedAliases = ['login', 'register', 'dashboard', 'api', 'stats'];
      
      if (reservedAliases.includes(customAlias.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: 'This custom alias is a reserved keyword and cannot be used.',
        });
      }

      if (!aliasRegex.test(customAlias)) {
        return res.status(400).json({
          success: false,
          message: 'Custom alias must be 3-20 alphanumeric characters or hyphens/underscores.',
        });
      }

      // Check duplicate custom alias
      const aliasInUse = await isCodeInUse(customAlias);
      if (aliasInUse) {
        return res.status(400).json({
          success: false,
          message: 'This custom alias is already in use. Please choose another one.',
        });
      }
      code = customAlias;
    } else {
      // Generate unique short code
      let attempts = 0;
      do {
        code = generateShortCode(6);
        attempts++;
      } while ((await isCodeInUse(code)) && attempts < 10);

      if (attempts >= 10) {
        return res.status(500).json({
          success: false,
          message: 'Error generating unique short code. Please try again.',
        });
      }
    }

    // Construct full short URL
    // Use FRONTEND_URL or server host for shortcode redirection.
    // In our system, the backend redirects /:shortCode to the original URL.
    // Thus the short URL is http://localhost:5000/shortCode.
    const backendBaseUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
    const shortUrlString = `${backendBaseUrl}/${code}`;

    // Generate QR Code data URL
    const qrCodeUrl = await generateQRCodeDataURL(shortUrlString);

    // Parse expiry date if provided
    let parsedExpiry = null;
    if (expiryDate) {
      parsedExpiry = new Date(expiryDate);
      if (isNaN(parsedExpiry.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid expiry date format.',
        });
      }
    }

    // Create the URL doc
    const urlDoc = await Url.create({
      userId,
      originalUrl,
      shortCode: code,
      customAlias: customAlias || undefined,
      qrCodeUrl,
      expiryDate: parsedExpiry,
    });

    res.status(201).json({
      success: true,
      data: urlDoc,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all URLs for a user with Search, Sort, Pagination
// @route   GET /api/url/all
// @access  Private
exports.getUrls = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Destructure query params
    const { search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Build filter query
    const filter = { userId };
    if (search) {
      filter.$or = [
        { originalUrl: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
        { customAlias: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination calculations
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipNum = (pageNum - 1) * limitNum;

    // Sorting definition
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Retrieve documents and total count
    const total = await Url.countDocuments(filter);
    const urls = await Url.find(filter)
      .sort(sort)
      .skip(skipNum)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: urls,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single URL detail
// @route   GET /api/url/:id
// @access  Private
exports.getUrl = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, userId: req.user._id });
    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'URL not found or unauthorized access.',
      });
    }

    res.status(200).json({
      success: true,
      data: url,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a URL destination, customAlias or expiryDate
// @route   PUT /api/url/:id
// @access  Private
exports.updateUrl = async (req, res, next) => {
  try {
    const { originalUrl, customAlias, expiryDate } = req.body;
    const userId = req.user._id;

    // Find existing URL first
    const urlDoc = await Url.findOne({ _id: req.params.id, userId });
    if (!urlDoc) {
      return res.status(404).json({
        success: false,
        message: 'URL not found or unauthorized access.',
      });
    }

    // Handle Custom Alias Update
    if (customAlias && customAlias !== urlDoc.customAlias && customAlias !== urlDoc.shortCode) {
      const aliasRegex = /^[a-zA-Z0-9_-]{3,20}$/;
      const reservedAliases = ['login', 'register', 'dashboard', 'api', 'stats'];
      
      if (reservedAliases.includes(customAlias.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: 'This custom alias is a reserved keyword and cannot be used.',
        });
      }

      if (!aliasRegex.test(customAlias)) {
        return res.status(400).json({
          success: false,
          message: 'Custom alias must be 3-20 alphanumeric characters or hyphens/underscores.',
        });
      }

      // Check if alias is in use
      const aliasInUse = await isCodeInUse(customAlias);
      if (aliasInUse) {
        return res.status(400).json({
          success: false,
          message: 'This custom alias is already in use.',
        });
      }

      urlDoc.customAlias = customAlias;
      urlDoc.shortCode = customAlias; // Shortcode update to reflect customAlias for routing
    }

    if (originalUrl) {
      urlDoc.originalUrl = originalUrl;
    }

    // Expiry date update
    if (expiryDate !== undefined) {
      if (expiryDate === null || expiryDate === '') {
        urlDoc.expiryDate = undefined;
      } else {
        const parsedExpiry = new Date(expiryDate);
        if (isNaN(parsedExpiry.getTime())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid expiry date format.',
          });
        }
        urlDoc.expiryDate = parsedExpiry;
      }
    }

    // Regnerate QR code URL in case shortCode/customAlias or originalUrl changed
    const backendBaseUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
    const shortUrlString = `${backendBaseUrl}/${urlDoc.shortCode}`;
    urlDoc.qrCodeUrl = await generateQRCodeDataURL(shortUrlString);

    await urlDoc.save();

    res.status(200).json({
      success: true,
      data: urlDoc,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a URL
// @route   DELETE /api/url/:id
// @access  Private
exports.deleteUrl = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Find and delete Url
    const urlDoc = await Url.findOneAndDelete({ _id: req.params.id, userId });
    if (!urlDoc) {
      return res.status(404).json({
        success: false,
        message: 'URL not found or unauthorized access.',
      });
    }

    // Delete all associated visits
    await Visit.deleteMany({ urlId: urlDoc._id });

    res.status(200).json({
      success: true,
      message: 'URL and associated analytics deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};
