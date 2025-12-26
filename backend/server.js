// backend/server.js

const express = require('express');
const cors = require('cors');
const { getBotResponse } = require('./knowledgeBase');

const app = express();
app.use(cors()); // Allow frontend to access backend
app.use(express.json()); // Parse JSON body

// API endpoint
app.post('/api/chat', (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message required' });
    }

    const reply = getBotResponse(message);
    res.json({ reply });
});

// Serve frontend (optional)
app.use(express.static('../frontend'));

app.listen(3000, () => {
    console.log('Backend running on http://localhost:3000');
});
