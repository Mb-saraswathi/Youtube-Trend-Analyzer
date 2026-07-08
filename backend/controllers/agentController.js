const dataCollectionAgent = require('../agents/dataCollectionAgent');
const trendAnalysisAgent = require('../agents/trendAnalysisAgent');
const contentStrategyAgent = require('../agents/contentStrategyAgent');
const reportAgent = require('../agents/reportAgent');

// POST /api/agent/run
exports.runTrendAgent = async (req, res) => {
  try {
    const { category = 'Technology', dateRange = 'Last 30 days' } = req.body;

    // Sequential agent pipeline
    const step1 = await dataCollectionAgent.run({ category, dateRange });
    const step2 = await trendAnalysisAgent.run(step1);
    const step3 = await contentStrategyAgent.run(step2, category);
    const step4 = await reportAgent.run(step1, step2, step3);

    res.json({
      success: true,
      pipeline: [
        { step: 1, ...step1, videos: undefined, topics: undefined, keywords: undefined },
        { step: 2, ...step2, fullReport: undefined },
        { step: 3, ...step3 },
        { step: 4, ...step4, fullReport: undefined },
      ],
      report: step4,
      completedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Agent pipeline error:', err);
    res.status(500).json({ error: 'Agent pipeline failed. Please try again.' });
  }
};
