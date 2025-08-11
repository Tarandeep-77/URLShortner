const express = require('express');
const router = express.Router();
const { handleGenerateNewShortURL, handleGetAnalytics, handleGetAllUrls } = require('../controllers/url');

router.post('/',handleGenerateNewShortURL)
router.get('/analytics/:shortId', handleGetAnalytics);
router.get('/all', handleGetAllUrls); // ✅ New route
module.exports = router;