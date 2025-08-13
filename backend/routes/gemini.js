const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();

const GEMINI_API_KEY = 'AIzaSyDUndVo480AuIKLCaVQ4Nrf6mffFdXXWsE';

router.post('/chat', async (req, res) => {
  const { message } = req.body;
  // Use the least heavy model: gemini-1.5-flash-8b-001
  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-8b-001:generateContent?key=${GEMINI_API_KEY}`;
  const body = {
    contents: [{ parts: [{ text: message }] }]
  };
  try {
    const apiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await apiRes.json();
    if (data.error) {
      console.error('Gemini API error:', data.error);
    }
    res.json(data);
  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).json({ error: 'Failed to contact Gemini API', details: err.message });
  }
});

router.get('/models', async (req, res) => {
  const url = `https://generativelanguage.googleapis.com/v1/models?key=${GEMINI_API_KEY}`;
  try {
    const apiRes = await fetch(url);
    const data = await apiRes.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to list models', details: err.message });
  }
});

module.exports = router; 