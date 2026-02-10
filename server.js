// server.js - Backend proxy server for Clarity CRM API
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Proxy endpoint for Clarity CRM API
app.post('/api/clarity/:operation', async (req, res) => {
  try {
    const { operation } = req.params;
    const { apiKey, ...requestBody } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'API key is required' });
    }

    const clarityResponse = await fetch(
      `https://claritymobileapi.claritycrm.com/api/v1/Account/${operation}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          APIKey: apiKey,
          Resource: 'Account',
          Operation: operation,
          ...requestBody
        })
      }
    );

    const data = await clarityResponse.json();
    res.json(data);
  } catch (error) {
    console.error('Clarity CRM API Error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch from Clarity CRM',
      message: error.message 
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Clarity CRM Proxy Server running on http://localhost:${PORT}`);
  console.log(`Frontend should connect to: http://localhost:${PORT}/api/clarity/Get`);
});
