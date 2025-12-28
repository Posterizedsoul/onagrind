# Focus Clock

A calm, beautiful clock app for students focused on deep concentration and study sessions.

![Focus Clock](./docs/screenshot.png)

## Features

### 🕐 **Beautiful Time Display**
- Clean, minimal clock interface
- 12-hour or 24-hour format toggle
- Optional seconds and date display
- Elegant typography with multiple size options

### 🍅 **Calm Pomodoro Timer**
- Meditative progress ring animation
- Configurable work/break durations
- Session tracking
- Auto-start option
- Non-intrusive visual completion indicator

### 🎨 **Theme System**
- 6 calm color themes: Ocean, Forest, Sunset, Lavender, Minimal, Light
- Smooth theme transitions
- Persisted preferences

### 👥 **Shared Study Rooms**
- Create rooms with shareable links
- Real-time synchronized clocks
- Shared Pomodoro sessions
- See how many people are studying together

### 📱 **Full-Screen & Wake Lock**
- Distraction-free full-screen mode
- Keep screen awake while studying
- PWA support - install as an app
- Works offline

### ♿ **Accessibility First**
- ARIA labels throughout
- Keyboard navigation
- Reduced motion support
- High contrast option
- Screen reader friendly

### 🔒 **Privacy Focused**
- No ads or tracking
- All preferences stored locally
- No accounts required
- No data collection

## Tech Stack

- **Runtime**: [Bun](https://bun.sh/) - Fast JavaScript runtime
- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Bun native HTTP server + WebSockets
- **PWA**: vite-plugin-pwa

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed (v1.0+)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/focus-clock.git
cd focus-clock
```

2. Install dependencies:
```bash
# Backend
cd backend
bun install

# Frontend
cd ../frontend
bun install
```

### Development

1. Start the backend server:
```bash
cd backend
bun run dev
```
The API server will start on `http://localhost:3001`

2. In a new terminal, start the frontend:
```bash
cd frontend
bun run dev
```
The app will open at `http://localhost:5173`

### Production Build

```bash
# Build frontend
cd frontend
bun run build

# Start backend
cd ../backend
bun run start
```

## Project Structure

```
CLOCK/
├── backend/
│   ├── src/
│   │   ├── server.ts      # Main server with HTTP & WebSocket
│   │   └── rooms.ts       # Room management logic
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Clock.tsx          # Main clock display
│   │   │   ├── PomodoroTimer.tsx  # Pomodoro interface
│   │   │   ├── PomodoroRing.tsx   # Calm animated ring
│   │   │   ├── ControlBar.tsx     # Bottom control bar
│   │   │   └── Settings.tsx       # Settings panel
│   │   ├── contexts/
│   │   │   ├── SettingsContext.tsx # User preferences
│   │   │   ├── ThemeContext.tsx    # Theme management
│   │   │   └── TimeSyncContext.tsx # Time synchronization
│   │   ├── hooks/
│   │   │   ├── useFullscreen.ts   # Fullscreen API
│   │   │   ├── useWakeLock.ts     # Wake Lock API
│   │   │   ├── usePomodoro.ts     # Pomodoro logic
│   │   │   └── useRoom.ts         # WebSocket room
│   │   ├── pages/
│   │   │   └── RoomPage.tsx       # Shared room page
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## API Endpoints

### Time Sync
- `GET /api/time` - Get current server timestamp
- `GET /api/sync` - NTP-style time sync endpoint

### Rooms
- `POST /api/rooms` - Create a new room
- `GET /api/rooms/:id` - Get room info

### WebSocket
- `ws://localhost:3001/ws` - WebSocket endpoint for real-time room updates

## Configuration

### Environment Variables

**Frontend** (`.env`):
```env
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001
```

**Backend**:
```env
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

## Pomodoro Animation Design

The Pomodoro ring animation follows these principles for calm, focused work:

1. **Slow, smooth transitions** - Progress updates use 1-second easing curves
2. **Subtle breathing glow** - 6-second ambient pulse when running
3. **No ticking or urgency** - No sharp motions or countdown pressure
4. **Graceful pause/resume** - Opacity changes, no jumps
5. **Quiet completion** - Soft pulse instead of alerts
6. **Respects reduced-motion** - Fully honors system preferences

## Monetization (Future)

Ethical monetization ideas:
- **Theme Packs**: Premium calm themes (nature, space, seasonal)
- **Group Features**: Extended room capacity for schools/teams
- **Tip Jar**: Optional support for development

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Inspired by the need for distraction-free study tools
- Built with accessibility and privacy as core principles
- Designed to make time feel calm, not pressured
