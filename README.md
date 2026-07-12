# Video consultation token server

Issues short-lived Agora RTC tokens so only your app's users can join a
video consultation channel — not anyone who has the App ID.

## Local setup

```
cd server
npm install
cp .env.example .env
# edit .env: paste your Agora Primary Certificate into AGORA_APP_CERTIFICATE
npm start
```

Server runs on `http://localhost:8787` by default. Test it:

```
curl "http://localhost:8787/rtc-token?channelName=test123"
```

## Deploying

Any Node host works (Render, Railway, Fly.io, a VPS, etc). The steps are
the same everywhere:

1. Push this `server/` folder to its own repo (or a subfolder of your
   existing one).
2. Set two environment variables on the host: `AGORA_APP_ID` and
   `AGORA_APP_CERTIFICATE`. Do **not** put the certificate in code or in
   the Flutter app — only this server should ever hold it.
3. Deploy. Note the public URL, e.g. `https://your-app.onrender.com`.
4. Put that URL into the Flutter app's `TokenServerConfig.baseUrl`
   (`lib/config/video_call_config.dart`).

## Endpoint

`GET /rtc-token?channelName=<channel>&uid=<uid>`

Returns:
```json
{ "token": "007eJx...", "uid": 0, "channelName": "APT-2201", "expiresAt": 1752345678 }
```

Tokens expire after 1 hour (`TOKEN_EXPIRY_SECONDS` in `index.js`) — the
Flutter app fetches a fresh one each time someone joins a call, so this
just needs to comfortably outlast one consultation.
