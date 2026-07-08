const express = require('express');
const router = express.Router();
const {
  getOverview,
  getTrendingTopics,
  getCategories,
  getKeywords,
  getTopCreators,
  getTrendingVideosAnalytics,
} = require('../controllers/analyticsController');

router.get('/overview', getOverview);
router.get('/trending-topics', getTrendingTopics);
router.get('/categories', getCategories);
router.get('/keywords', getKeywords);
router.get('/top-creators', getTopCreators);
router.get('/trending-videos', getTrendingVideosAnalytics);

module.exports = router;
