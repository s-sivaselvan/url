const Url = require('../models/Url');
const Visit = require('../models/Visit');
const mongoose = require('mongoose');

// @desc    Get analytics for a specific URL
// @route   GET /api/analytics/:urlId
// @access  Private
exports.getUrlAnalytics = async (req, res, next) => {
  try {
    const { urlId } = req.params;
    const userId = req.user._id;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(urlId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid URL ID.',
      });
    }

    // Verify ownership
    const urlDoc = await Url.findOne({ _id: urlId, userId });
    if (!urlDoc) {
      return res.status(404).json({
        success: false,
        message: 'URL not found or unauthorized access.',
      });
    }

    const oid = new mongoose.Types.ObjectId(urlId);

    // 1. Total Clicks & Last Visit
    const totalClicks = urlDoc.clickCount;
    const lastVisitDoc = await Visit.findOne({ urlId }).sort({ timestamp: -1 });
    const lastVisit = lastVisitDoc ? lastVisitDoc.timestamp : null;

    // 2. Recent Visits (limit 15)
    const recentVisits = await Visit.find({ urlId })
      .sort({ timestamp: -1 })
      .limit(15)
      .select('timestamp ipAddress browser device os');

    // 3. Browser Distribution
    const browserDist = await Visit.aggregate([
      { $match: { urlId: oid } },
      { $group: { _id: '$browser', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
      { $sort: { value: -1 } }
    ]);

    // 4. Device Distribution
    const deviceDist = await Visit.aggregate([
      { $match: { urlId: oid } },
      { $group: { _id: '$device', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
      { $sort: { value: -1 } }
    ]);

    // 5. OS Distribution
    const osDist = await Visit.aggregate([
      { $match: { urlId: oid } },
      { $group: { _id: '$os', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
      { $sort: { value: -1 } }
    ]);

    // 6. Time-Series Daily Click Trend (Last 7 Days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyTrend = await Visit.aggregate([
      { 
        $match: { 
          urlId: oid,
          timestamp: { $gte: sevenDaysAgo }
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          clicks: { $sum: 1 }
        }
      },
      { $project: { date: '$_id', clicks: 1, _id: 0 } },
      { $sort: { date: 1 } }
    ]);

    // Fill in dates with 0 clicks if there are no visits for that day
    const fullDailyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      const match = dailyTrend.find(item => item.date === dateString);
      fullDailyTrend.push({
        date: dateString,
        clicks: match ? match.clicks : 0
      });
    }

    res.status(200).json({
      success: true,
      data: {
        url: {
          id: urlDoc._id,
          originalUrl: urlDoc.originalUrl,
          shortCode: urlDoc.shortCode,
          customAlias: urlDoc.customAlias,
          createdAt: urlDoc.createdAt,
          expiryDate: urlDoc.expiryDate
        },
        stats: {
          totalClicks,
          lastVisit,
          recentVisits,
          browserDist,
          deviceDist,
          osDist,
          dailyTrend: fullDailyTrend
        }
      }
    });
  } catch (err) {
    next(err);
  }
};
