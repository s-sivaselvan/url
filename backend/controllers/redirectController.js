const Url = require('../models/Url');
const Visit = require('../models/Visit');
const UAParser = require('ua-parser-js');

// @desc    Redirect to original URL and log analytics visit
// @route   GET /:shortCode
// @access  Public
exports.redirectUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    // Search by shortCode or customAlias
    const urlDoc = await Url.findOne({
      $or: [{ shortCode }, { customAlias: shortCode }],
    });

    if (!urlDoc) {
      return res.status(404).send(`
        <html>
          <head>
            <title>Link Not Found</title>
            <style>
              body { font-family: sans-serif; text-align: center; padding: 50px; background-color: #0f172a; color: #f1f5f9; }
              .card { max-width: 500px; margin: 0 auto; background: #1e293b; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.3); }
              h1 { color: #f43f5e; font-size: 28px; }
              a { color: #8b5cf6; text-decoration: none; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>404 - Link Not Found</h1>
              <p>The link you are trying to reach does not exist or has been deleted.</p>
              <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}">Create your own short links at Linkly</a></p>
            </div>
          </body>
        </html>
      `);
    }

    // Check expiry
    if (urlDoc.expiryDate && new Date(urlDoc.expiryDate) < new Date()) {
      return res.status(410).send(`
        <html>
          <head>
            <title>Link Expired</title>
            <style>
              body { font-family: sans-serif; text-align: center; padding: 50px; background-color: #0f172a; color: #f1f5f9; }
              .card { max-width: 500px; margin: 0 auto; background: #1e293b; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.3); }
              h1 { color: #eab308; font-size: 28px; }
              a { color: #8b5cf6; text-decoration: none; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>This link has expired.</h1>
              <p>The owner of this link set an expiration date which has passed.</p>
              <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}">Create your own short links at Linkly</a></p>
            </div>
          </body>
        </html>
      `);
    }

    // Capture User Agent Details
    const ua = req.headers['user-agent'] || '';
    const parser = new UAParser(ua);
    const uaResult = parser.getResult();

    const browser = uaResult.browser.name || 'Unknown';
    const os = uaResult.os.name || 'Unknown';
    let device = uaResult.device.type || 'desktop'; // default to desktop if null

    // Determine IP address
    let ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
    if (ipAddress.includes(',')) {
      ipAddress = ipAddress.split(',')[0].trim();
    }

    // Log the visit asynchronously to not block the redirect
    Visit.create({
      urlId: urlDoc._id,
      ipAddress,
      browser,
      device,
      os,
      timestamp: new Date()
    }).catch(err => console.error('Error logging visit:', err));

    // Increment click count
    urlDoc.clickCount += 1;
    await urlDoc.save();

    // Redirect
    // Ensure originalUrl includes protocol
    let destination = urlDoc.originalUrl;
    if (!/^https?:\/\//i.test(destination)) {
      destination = `http://${destination}`;
    }

    res.redirect(302, destination);
  } catch (err) {
    next(err);
  }
};
