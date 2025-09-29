// Lightweight alias endpoint that proxies to reservation.js with action=reply
const jwt = require('jsonwebtoken');

module.exports = async (req, res) => {
  try {
    let payload = {};
    if (req.method === 'GET') {
      const { token, reply } = req.query || {};
      if (!token || !reply) {
        res.status(400).send('Ungültiger Link');
        return;
      }
      const secret = process.env.JWT_SECRET || 'change_me';
      payload = jwt.verify(token, secret);
      req.body = { ...payload, reply, action: 'reply' };
    } else if (req.method === 'POST') {
      const body = req.body || {};
      req.body = { ...body, action: 'reply' };
    } else {
      res.status(405).json({ ok: false, error: 'Method Not Allowed' });
      return;
    }

    const reservation = require('./reservation');
    return reservation(req, res);
  } catch (e) {
    console.error('Reply error:', e);
    res.status(400).send('Link abgelaufen oder ungültig.');
  }
};


