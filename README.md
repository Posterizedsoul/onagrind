# 🍅 On A Grind

A beautiful, calm Pomodoro timer and focus clock for students and deep work.

## ✨ Features

- **🕐 Beautiful Clock** - Clean, minimal display with 12/24-hour format
- **🍅 Pomodoro Timer** - Multiple styles (Ring, Flip, Digital, Minimal, Blocks)
- **📊 Focus Stats** - Heatmap tracking of your focus sessions
- **✅ Task List** - Mark tasks to focus on during Pomodoro sessions
- **🎨 Themes** - Multiple beautiful themes (Ocean, Forest, Sunset, Lavender, etc.)
- **🔗 Share Timer** - Share your Pomodoro settings via link or QR code
- **🎵 Spotify Integration** - Background music while working
- **👁️ Zen Mode** - Distraction-free focus display
- **📱 PWA** - Install as an app, works offline
- **🔒 Privacy First** - No accounts, no tracking, all data stored locally

## 🚀 Quick Start

```bash
cd frontend
bun install
bun run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 📦 Build & Deploy

```bash
cd frontend
bun run build
```

Deploy the `dist/` folder to any static host:
- [Vercel](https://vercel.com) (recommended)
- [Netlify](https://netlify.com)
- [Cloudflare Pages](https://pages.cloudflare.com)

## 🛠️ Tech Stack

- **React 19** + TypeScript
- **Vite** - Fast build tool
- **Tailwind CSS** - Styling
- **PWA** - Offline support

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/     # UI components
│   ├── contexts/       # React contexts (settings, theme, etc.)
│   ├── hooks/          # Custom hooks
│   └── utils/          # Utilities (timer sharing, etc.)
├── public/             # Static assets
└── dist/               # Production build
```

## 🔗 Timer Sharing

Share your Pomodoro settings without a server:
1. Click the share icon in the Pomodoro timer
2. Copy the link or scan the QR code
3. Recipients get your exact timer configuration

## License

MIT
