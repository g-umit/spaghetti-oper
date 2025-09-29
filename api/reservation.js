// Serverless email sender for reservation requests (Vercel Function)
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');

// Expected env vars (configure in Vercel → Settings → Environment Variables):
// SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, TO_EMAIL, FROM_EMAIL

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const body = req.body || {};
    const action = body.action || 'create';
    const {
      name = '',
      email = '',
      phone = '',
      date = '',
      time = '',
      guests = '',
      message = ''
    } = body;

    // Basic validation
    if (!name || !email || !phone || !date || !time || !guests) {
      res.status(400).json({ ok: false, error: 'Bitte alle Pflichtfelder ausfüllen.' });
      return;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465, // true for 465
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const toEmail = process.env.TO_EMAIL;
    const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_USER;

    const subject = action === 'reply'
      ? `Antwort zur Reservierung (${date} ${time})`
      : `Neue Reservierungsanfrage von ${name}`;

    const text = (action === 'reply')
      ? `Guten Tag ${name},\n\n` +
        `${body.reply === 'confirm' ? 'wir bestätigen hiermit Ihre Reservierung.' : 'wir stornieren hiermit Ihre Reservierung.'}\n\n` +
        `Details:\n` +
        `Datum: ${date}\nUhrzeit: ${time}\nGäste: ${guests}\n\n` +
        `Viele Grüße\nSpaghetti Oper`
      : `Neue Reservierungsanfrage\n\n` +
      `Name: ${name}\n` +
      `E-Mail: ${email}\n` +
      `Telefon: ${phone}\n` +
      `Datum: ${date}\n` +
      `Uhrzeit: ${time}\n` +
      `Gäste: ${guests}\n` +
      `Nachricht: ${message || '-'}\n`;

    const html = (action === 'reply')
      ? `
        <h2>${body.reply === 'confirm' ? 'Reservierung bestätigt' : 'Reservierung storniert'}</h2>
        <p>Guten Tag ${name},</p>
        <p>${body.reply === 'confirm' ? 'wir bestätigen hiermit Ihre Reservierung.' : 'wir stornieren hiermit Ihre Reservierung.'}</p>
        <p><strong>Datum:</strong> ${date}<br/><strong>Uhrzeit:</strong> ${time}<br/><strong>Gäste:</strong> ${guests}</p>
        <p>Viele Grüße<br/>Spaghetti Oper</p>
      `
      : `
        <h2>Neue Reservierungsanfrage</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>E-Mail:</strong> ${email}</p>
        <p><strong>Telefon:</strong> ${phone}</p>
        <p><strong>Datum:</strong> ${date}</p>
        <p><strong>Uhrzeit:</strong> ${time}</p>
        <p><strong>Gäste:</strong> ${guests}</p>
        <p><strong>Nachricht:</strong><br/>${(message || '-').replace(/\n/g, '<br/>')}</p>
        ${(() => {
          try {
            const secret = process.env.JWT_SECRET || 'change_me';
            const tokenPayload = { name, email, phone, date, time, guests };
            const token = jwt.sign(tokenPayload, secret, { expiresIn: '7d' });
            const base = process.env.BASE_URL || '';
            const confirmUrl = `${base}/api/reply?token=${encodeURIComponent(token)}&reply=confirm`;
            const cancelUrl = `${base}/api/reply?token=${encodeURIComponent(token)}&reply=cancel`;
            return `
              <hr/>
              <p><strong>Schnelle Antwort:</strong></p>
              <p>
                <a href="${confirmUrl}" style="background:#2e7d32;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;margin-right:8px;display:inline-block">Reservierung bestätigen</a>
                <a href="${cancelUrl}" style="background:#b71c1c;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">Reservierung stornieren</a>
              </p>
              <p>Falls Buttons nicht funktionieren, kopiere die Links:</p>
              <p>Bestätigen: ${confirmUrl}<br/>Stornieren: ${cancelUrl}</p>
            `;
          } catch (_) {
            return '';
          }
        })()}
      `;

    if (action === 'reply') {
      // send reply to customer
      await transporter.sendMail({
        from: fromEmail,
        to: email,
        subject,
        text,
        html,
      });
    } else {
      // send new inquiry to restaurant
      await transporter.sendMail({
        from: fromEmail,
        to: toEmail,
        replyTo: email,
        subject,
        text,
        html,
      });
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Reservation mail error:', err);
    res.status(500).json({ ok: false, error: 'Versand fehlgeschlagen.' });
  }
};


