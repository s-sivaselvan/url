const Url = require('../models/Url');
const Visit = require('../models/Visit');

// @desc    Get public stats for a short code
// @route   GET /api/stats/:shortCode
// @access  Public
exports.getPublicStats = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    // Find the URL (via shortCode or customAlias)
    const urlDoc = await Url.findOne({
      $or: [{ shortCode }, { customAlias: shortCode }],
    });

    if (!urlDoc) {
      return res.status(404).json({
        success: false,
        message: 'URL short code not found.',
      });
    }

    // Get last visit timestamp
    const lastVisitDoc = await Visit.findOne({ urlId: urlDoc._id }).sort({ timestamp: -1 });

    res.status(200).json({
      success: true,
      data: {
        shortCode: urlDoc.shortCode,
        originalUrl: urlDoc.originalUrl,
        clickCount: urlDoc.clickCount,
        createdAt: urlDoc.createdAt,
        lastVisited: lastVisitDoc ? lastVisitDoc.timestamp : null,
        expiryDate: urlDoc.expiryDate,
      },
    });
  } catch (err) {
    next(err);
  }
};
