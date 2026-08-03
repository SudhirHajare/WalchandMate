# 🎥 WalchandMate — Random Video Chat

**WalchandMate** .

![Stack](https://img.shields.io/badge/React-18-blue?logo=react) ![Stack](https://img.shields.io/badge/Socket.IO-4-black?logo=socket.io) ![Stack](https://img.shields.io/badge/WebRTC-green?logo=webrtc) ![Stack](https://img.shields.io/badge/Express-4-lightgrey?logo=express) ![Stack](https://img.shields.io/badge/TailwindCSS-3-blue?logo=tailwindcss)

---
Live Link : https://walchand-mate.vercel.app/

## ✨ Features

- 🎬 **One-to-One Video Chat** — WebRTC-powered peer-to-peer video calling
- 🔀 **Random Matching** — Instantly paired with a random online user
- ⏭️ **Next Button** — Skip the current partner and find a new one
- 📷 **Camera Toggle** — Turn your camera on/off during chat
- 🎤 **Mic Toggle** — Mute/unmute your microphone
- 🔍 **Searching Animation** — "Searching for partner..." with animated UI
- 🔄 **Auto Reconnect** — Automatically finds a new partner when one disconnects
- 📱 **Responsive UI** — Works on desktop, tablet, and mobile
- 🚫 **No Auth Required** — Jump in instantly with zero sign-up
- 🗄️ **No Database** — Everything runs in-memory, nothing is stored

---

## 🛠️ Tech Stack

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Frontend   | React 18, Vite 5, Tailwind CSS 3 |
| Backend    | Node.js, Express.js              |
| Signaling  | Socket.IO 4                      |
| Video      | WebRTC (native browser API)       |
| Icons      | Lucide React                      |

---

## 📁 Folder Structure

```
walchandmate/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── HomePage.jsx       # Landing page
│   │   │   ├── VideoChat.jsx      # Main video chat component
│   │   │   └── Controls.jsx       # Media control buttons
│   │   ├── App.jsx                # Root component
│   │   ├── main.jsx               # Entry point
│   │   └── index.css              # Tailwind + custom styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── server/                    # Express + Socket.IO backend (MVC)
│   ├── config/
│   │   └── socket.js              # Socket.IO server config
│   ├── controllers/
│   │   └── socketController.js    # Socket event handlers
│   ├── models/
│   │   └── userQueue.js           # In-memory user queue
│   ├── routes/
│   │   └── index.js               # Express routes
│   ├── server.js                  # Server entry point
│   └── package.json
├── package.json               # Root scripts (concurrently)
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ recommended
- **npm** v9+
- A modern browser (Chrome, Firefox, Edge, Safari)
- Camera and microphone access

### Installation

```bash
# 1. Clone or navigate to the project directory
cd walchandmate

# 2. Install all dependencies (root + server + client)
npm install

# 3. Start both server and client in development mode
npm run dev
```

That's it! The application will start:

| Service  | URL                        |
| -------- | -------------------------- |
| Client   | http://localhost:5173      |
| Server   | http://localhost:3001      |

### Running Individually

```bash
# Start only the server
npm run dev:server

# Start only the client
npm run dev:client
```

---

## 🎮 How to Use

1. Open **http://localhost:5173** in your browser
2. Click **"Start Chat"** on the landing page
3. Allow camera and microphone permissions when prompted
4. Wait while the app searches for a partner
5. Once matched, enjoy your video chat!
6. Use the control bar at the bottom:
   - 📷 Toggle camera on/off
   - 🎤 Toggle microphone on/off
   - ⏭️ **Next** — skip to a new partner
   - 📞 **Leave** — exit the chat

### Testing Locally

To test with two users on the same machine:
1. Open **http://localhost:5173** in one browser tab
2. Open **http://localhost:5173** in another tab (or incognito window)
3. Click "Start Chat" on both tabs
4. They will be matched automatically!

---

## 🔧 Architecture

### Signaling Flow (Socket.IO)

```
User A                    Server                    User B
  │                         │                         │
  ├── join-queue ──────────►│                         │
  │                         │◄────────── join-queue ──┤
  │                         │                         │
  │◄────── matched ─────────┤──────── matched ───────►│
  │      (initiator:true)   │     (initiator:false)   │
  │                         │                         │
  ├── offer ───────────────►│──────── offer ─────────►│
  │                         │                         │
  │◄──────── answer ────────┤◄─────── answer ─────────┤
  │                         │                         │
  ├── ice-candidate ───────►│◄──── ice-candidate ─────┤
  │◄── ice-candidate ───────┤──── ice-candidate ──────►│
  │                         │                         │
  │     ★ P2P Video Connected ★                       │
```

### WebRTC Connection

- Uses Google STUN servers for NAT traversal
- Peer-to-peer video/audio streaming
- ICE candidate queuing for reliable connection setup

---

## ⚠️ Notes

- This app requires **HTTPS** in production for WebRTC to work (localhost is fine for development)
- Both users must allow camera/microphone permissions
- WebRTC connections are peer-to-peer; no video data passes through the server
- The server only handles signaling (connecting users and exchanging WebRTC metadata)

---

## 📄 License
