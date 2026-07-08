const { generateContent } = require('../services/llmService');
const { niches } = require('../data/mockData');

// POST /api/content/generate
exports.generateContent = async (req, res) => {
  try {
    const { niche } = req.body;
    if (!niche) return res.status(400).json({ error: 'Niche is required' });

    const content = await generateContent(niche);

    res.json({
      success: true,
      ...content,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Content generation error:', err);
    res.status(500).json({ error: 'Content generation failed. Please try again.' });
  }
};

// GET /api/content/niches
exports.getNiches = async (req, res) => {
  res.json({ success: true, niches });
};
