require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const client = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post('/api/generate-quiz', async (req, res) => {
  const { topic, difficulty } = req.body;

  if (!topic || !difficulty) {
    return res.status(400).json({ error: 'Topic and difficulty are required.' });
  }

  const prompt = `You are a quiz generator. Based on the content below, generate exactly 5 multiple choice questions.

Difficulty: ${difficulty}

Rules:
- Each question must have exactly 4 options labeled A, B, C, D
- Only one option is correct
- Randomize the position of the correct answer
- Return ONLY valid JSON, no extra text, no markdown, no code fences

Format:
[
  {
    "question": "Question text here?",
    "options": {
      "A": "Option A",
      "B": "Option B",
      "C": "Option C",
      "D": "Option D"
    },
    "answer": "B"
  }
]

Content:
${topic}`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.trim();
    const questions = JSON.parse(raw);

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(500).json({ error: 'Invalid response from AI.' });
    }

    res.json({ questions });
  } catch (err) {
    console.error('Error generating quiz:', err.message);
    res.status(500).json({ error: 'Failed to generate quiz. Please try again.' });
  }
});

app.listen(port, () => {
  console.log(`Study Quiz Generator running at http://localhost:${port}`);
});
