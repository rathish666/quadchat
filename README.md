# 🔷 QuadChat — Private Real-Time Chat for 4 Friends

A full-stack real-time chat application built with Node.js, Express, and Socket.IO.
Supports text, images, videos, and file sharing — invite-only with a group access code.

---

## 📁 Project Structure

```
quadchat/
├── server.js              # Backend: Express + Socket.IO + Multer
├── package.json
├── public/
│   ├── index.html         # Full SPA (Intro + Access + Chat pages)
│   ├── manifest.json      # PWA manifest (for "Install App")
│   ├── sw.js              # Service Worker (offline support)
│   ├── css/
│   │   └── style.css      # All styles
│   ├── js/
│   │   └── app.js         # Frontend Socket.IO logic
│   ├── icons/
│   │   ├── icon-192.png   # PWA icon
│   │   └── icon-512.png   # PWA icon
│   └── uploads/           # Uploaded files stored here (auto-created)
└── README.md
```

---

## ⚙️ Setup & Run Locally

### 1. Install Node.js
Download from https://nodejs.org (v18 or higher recommended)

### 2. Install dependencies
```bash
cd quadchat
npm install
```

### 3. Change the access code (optional)
Open `server.js` and find this line near the top:
```js
const ACCESS_CODE = "QUAD2024";
```
Change `"QUAD2024"` to any secret code you and your friends agree on.

### 4. Start the server
```bash
# Production mode
npm start

# Development mode (auto-restarts on changes)
npm run dev
```

### 5. Open the app
Visit: **http://localhost:3000**

Share the access code with your 3 friends and you're good to go!

---

## 🔑 How to Use

| Step | What to do |
|------|-----------|
| 1 | Open the app at your server URL |
| 2 | Click **"Enter Your Group"** |
| 3 | Enter the access code (default: `QUAD2024`) |
| 4 | Enter your name |
| 5 | Click **"Join Chat"** |
| 6 | Start messaging! |

### Supported message types:
- ✅ **Text** — type and press Enter or click send
- ✅ **Images** — click the 📎 button and choose an image
- ✅ **Videos** — click the 📎 button and choose a video
- ✅ **Files** — any file up to 50MB

### Features:
- 🟢 Real-time typing indicator
- 🟢 "User joined / left" notifications
- 🟢 Online user avatars in header
- 🟢 Message timestamps
- 🟢 Chat history (last 50 messages shown on join)
- 🟢 Max 4 users enforced

---

## 🌐 Deploy Online (So all 4 friends can use it)

### Option A — Railway (Recommended, Free)
1. Push code to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Select your repo → Railway auto-detects Node.js
4. Set environment variable: `PORT=3000` (or Railway sets it automatically)
5. Share the generated URL with friends

### Option B — Render (Free)
1. Go to https://render.com → New → Web Service
2. Connect your GitHub repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Deploy and share the URL

### Option C — VPS (DigitalOcean / Linode)
```bash
# On your server
git clone <your-repo>
cd quadchat
npm install
npm install -g pm2
pm2 start server.js --name quadchat
pm2 startup
```

---

## 📱 How to Publish on Google Play Store (TWA Method)

QuadChat is a **Progressive Web App (PWA)** — you can wrap it for the Play Store using **Trusted Web Activity (TWA)** via **Bubblewrap** (Google's official tool). This is FREE and doesn't require Android coding.

### Step 1 — Deploy online first
Your app must be live at an HTTPS URL (e.g. `https://quadchat.railway.app`).

### Step 2 — Install Bubblewrap
```bash
npm install -g @bubblewrap/cli
```

Requires: Java JDK 8+ and Android SDK (install Android Studio from https://developer.android.com/studio)

### Step 3 — Initialize the TWA project
```bash
mkdir quadchat-android && cd quadchat-android
bubblewrap init --manifest https://your-app-url.com/manifest.json
```
Bubblewrap will ask you:
- App name → `QuadChat`
- Package name → `com.yourname.quadchat`
- Version → `1`
- Signing key → press Enter to generate a new one

### Step 4 — Build the APK/AAB
```bash
bubblewrap build
```
This generates `app-release-signed.apk` and `app-release-bundle.aab`

### Step 5 — Create a Google Play Developer Account
- Go to https://play.google.com/console
- Pay the one-time $25 registration fee
- Create a new app

### Step 6 — Set up Digital Asset Links (required for TWA)
Add this file to your web server at `/.well-known/assetlinks.json`:
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.yourname.quadchat",
    "sha256_cert_fingerprints": ["YOUR_SHA256_FINGERPRINT"]
  }
}]
```
Get your fingerprint by running:
```bash
bubblewrap fingerprint
```

In Express `server.js`, serve this file:
```js
app.get('/.well-known/assetlinks.json', (req, res) => {
  res.json([/* paste the JSON above */]);
});
```

### Step 7 — Submit to Play Store
1. In Play Console → Production → Create new release
2. Upload the `.aab` file
3. Fill in store listing (description, screenshots, category: Communication)
4. Submit for review (takes 1–7 days)

### Step 8 — Serve on iOS (Apple App Store alternative)
For iOS, use **PWABuilder** (https://www.pwabuilder.com):
1. Enter your URL → Generate → iOS package
2. Follow Xcode instructions to submit to App Store (requires Apple Developer account = $99/year)

---

## 🔒 Security Notes

- The access code is currently hardcoded in `server.js`. For production, store it in an environment variable:
  ```js
  const ACCESS_CODE = process.env.ACCESS_CODE || "QUAD2024";
  ```
  Then set `ACCESS_CODE=MYSECRETCODE` in your hosting platform's environment variables.

- Uploaded files are stored in `/public/uploads/` — anyone with the URL can access them. For private file storage, consider Amazon S3 or Cloudflare R2.

- Add HTTPS in production (Railway/Render/Heroku do this automatically).

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express |
| Real-time | Socket.IO |
| File upload | Multer |
| Frontend | Vanilla HTML/CSS/JS |
| PWA | Web App Manifest + Service Worker |
| Play Store | Bubblewrap (TWA) |

---

## 📞 Support

This app is intentionally simple and self-hosted. To customize:
- Change `MAX_USERS` in `server.js` to allow more/fewer users
- Change `ACCESS_CODE` to your secret code
- Edit colors in `public/css/style.css` (look for `:root` CSS variables)
