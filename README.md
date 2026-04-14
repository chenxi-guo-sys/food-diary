# 📷 Camera Eat First

> A cute, minimal food diary web app. Photograph every meal, get AI-powered sticker cutouts, and browse your eating history on a timeline or calendar.

## ✨ Features

- **One-tap capture** — photograph meals instantly from camera or photo library
- **AI background removal** — powered by remove.bg, turns food photos into die-cut stickers
- **Timeline view** — all meals in chronological order, grouped by date
- **Calendar view** — monthly grid with stacked sticker thumbnails per day
- **Stats page** — daily meal cards with streak tracking
- **Edit & delete** — tap any entry to edit name, note, or date
- **Offline-first** — all data stored locally in the browser, no login required

## 🛠 Tech Stack

- React + Vite
- Pure CSS (no framework)
- localStorage for data persistence
- remove.bg API for background removal
- Anthropic Claude API for food name recognition

## 🚀 Getting Started

### 1. Clone the repo

git clone https://github.com/chenxi-guo-sys/food-diary.git
cd food-diary

### 2. Install dependencies

npm install

### 3. Set up environment variables

Copy .env.example to .env and fill in your API keys:

cp .env.example .env

VITE_REMOVEBG_API_KEY=your_remove_bg_api_key
VITE_ANTHROPIC_API_KEY=your_anthropic_api_key

Get your keys:
- remove.bg: https://www.remove.bg/api
- Anthropic: https://console.anthropic.com

### 4. Run locally

npm run dev

Open http://localhost:5173 in your browser.

## 📱 Add to Home Screen

After deploying, open the URL in your phone browser:
- **iPhone Safari**: tap Share → "Add to Home Screen"
- **Android Chrome**: tap Menu → "Add to Home Screen"

The app will appear on your home screen just like a native app.

## 🔑 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| VITE_REMOVEBG_API_KEY | remove.bg API key for background removal | Yes |
| VITE_ANTHROPIC_API_KEY | Anthropic API key for food recognition | Optional |

## 📦 Deploy to Vercel

1. Push to GitHub
2. Import repo at https://vercel.com
3. Add environment variables in Vercel dashboard
4. Deploy — done!

## 🗺 Roadmap

- [ ] IndexedDB for larger storage capacity
- [ ] AI calorie estimation
- [ ] Export / backup data
- [ ] React Native version for App Store release
- [ ] Cloud sync across devices

## 📄 License

MIT
