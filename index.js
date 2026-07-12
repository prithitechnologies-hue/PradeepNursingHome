require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { RtcTokenBuilder, RtcRole } = require('agora-token');

const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;
// How long a token stays valid after it's issued. The app should fetch a
// fresh token each time someone joins a call, so this only needs to
// comfortably cover the length of one consultation.
const TOKEN_EXPIRY_SECONDS = 60 * 60; // 1 hour

if (!APP_ID || !APP_CERTIFICATE) {
  console.error(
    'Missing AGORA_APP_ID or AGORA_APP_CERTIFICATE. Copy .env.example to .env and fill both in.'
  );
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

// GET /rtc-token?channelName=<channel>&uid=<uid>
//
// uid is optional — pass 0 to let Agora assign one. In this app the
// Flutter client always joins with uid 0, so 0 is the default here too.
app.get('/rtc-token', (req, res) => {
  const { channelName, uid } = req.query;

  if (!channelName || typeof channelName !== 'string') {
    return res.status(400).json({ error: 'channelName is required' });
  }

  const numericUid = uid !== undefined ? Number(uid) : 0;
  if (Number.isNaN(numericUid)) {
    return res.status(400).json({ error: 'uid must be a number' });
  }

  const expireTimestamp = Math.floor(Date.now() / 1000) + TOKEN_EXPIRY_SECONDS;

  const token = RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERTIFICATE,
    channelName,
    numericUid,
    RtcRole.PUBLISHER,
    expireTimestamp,
    expireTimestamp
  );

  res.json({ token, uid: numericUid, channelName, expiresAt: expireTimestamp });
});

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => console.log(`Token server listening on port ${PORT}`));
