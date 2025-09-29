require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();

// Static assets
app.use(express.static(path.join(__dirname)));
app.use(bodyParser.json({ limit: '1mb' }));

// Mount API routes similar to Vercel
app.post('/api/reservation', (req, res) => require('./api/reservation')(req, res));
app.get('/api/reply', (req, res) => require('./api/reply')(req, res));
app.post('/api/reply', (req, res) => require('./api/reply')(req, res));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Local server running at http://localhost:${PORT}`);
});


