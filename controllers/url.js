const shortid = require('shortid');
const URL = require('../models/url');

async function handleGenerateNewShortURL(req, res) {
    const body = req.body;
    if (!body.url)
        return res.status(400).json({ error: 'url is required' });

    try {
        const shortID = shortid.generate();
        await URL.create({
            shortId: shortID,
            redirectURL: body.url,
            visitHistory: [],
        });
        return res.json({ id: shortID });
    } catch (error) {
        console.error('Error in handleGenerateNewShortURL:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function handleGetAnalytics(req, res) {
    const shortId = req.params.shortId;
    const result = await URL.findOne({ shortId });
    if (!result) {
        return res.status(404).json({ error: 'Short URL not found' });
    }
    return res.json({
        totalClicks: result.visitHistory.length,
        analytics: result.visitHistory
    });
}

async function handleGetAllUrls(req, res) {
    const allUrls = await URL.find({});
    const result = allUrls.map(entry => ({
        shortId: entry.shortId,
        originalURL: entry.redirectURL,
        clicks: entry.visitHistory.length
    }));
    res.json(result);
}


module.exports = {
    handleGenerateNewShortURL,
    handleGetAnalytics,
    handleGetAllUrls
};
