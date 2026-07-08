const { generateText } = require('../services/llmService');

exports.chat = async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const context = history.map(h => `${h.role}: ${h.content}`).join('\n');
    const prompt = `You are TrendVision AI, a helpful, expert YouTube analytics and content strategy assistant.
Context of the conversation so far:
${context}

User: ${message}

TrendVision AI:`;

    const mockResponse = "That's a great question! Based on current YouTube trends, I'd recommend focusing on high-retention editing and clear, searchable titles. Let me know if you need specific keyword suggestions!";
    
    const reply = await generateText(prompt, mockResponse);
    
    res.json({ success: true, reply });
  } catch (err) {
    console.error('Assistant chat error:', err);
    res.status(500).json({ error: 'Failed to communicate with AI assistant' });
  }
};
