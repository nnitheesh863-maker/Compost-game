# G0494 — Compost Master: Turn Waste Into Wonders!

A 5-level 2.5D nature-adventure educational sorting game built with HTML5 Canvas 2D, GSAP UI transitions, Web Audio synthesis, Node.js + Express, Socket.IO, and MongoDB Atlas (Mongoose), configured for Vercel deployment.

## Game Overview

Step into the sunlit ecological garden as **Coco**, the Compost Guardian. Collect organic materials, understand how **Green Materials (Nitrogen)**, **Brown Materials (Carbon)**, and **Finished Compost (Nutrient Humus)** work together, maintain microbial moisture and heat balance, navigate moving conveyors and clockwork sorting stations, and earn the **Compost Guardian Trophy**.

### Visual Design System
- **Forest Green:** `#174C36`
- **Leaf Green:** `#78B957`
- **Harvest Gold:** `#F2C66D`
- **Rich Soil:** `#8C5738`
- **Warm Cream:** `#F1E6CC`
- **Organic Orange:** `#E58B52`

## Features

- **5 Distinct Playable Levels** progressing from relaxed garden sorting to multi-station clockwork challenges.
- **2.5D Layered Canvas Engine** with parallax hills, volumetric sunlight rays, swaying meadow wildflowers, animated butterflies, floating pollen, falling leaves, particle bursts, and camera shake.
- **Coco Character Rig** with 10 distinct animation states: `idle`, `walk`, `run`, `pickup`, `carry`, `sort`, `celebrate`, `confused`, `win`, and `lose`.
- **Meaningful Compost Education**: Incorrect drops never destroy materials—instead, Coco shows an informative explanation and returns the item so you can sort it accurately.
- **Living Compost Ecosystem (Levels 3–5)**: Balance Moisture (40%–65%) and Heat (45°C–65°C) by alternating Greens and Browns for a +25% Eco-Harmony bonus.
- **Procedural Web Audio Ambience & SFX**: Soft wind, chirping birds, pickup pops, combo chimes, victory fanfare, and volume/mute controls respecting autoplay policies.
- **Offline-Resilient Sync**: Fully playable offline via `localStorage` persistence; seamlessly syncs scores, achievements, and leaderboard entries to MongoDB Atlas and Socket.IO when connected.

## Five-Level Progression

| Level | Title | Difficulty | Mechanics & Challenge |
|---|---|---|---|
| 1 | **Garden Awakening** | Easy | Learn Green (Nitrogen), Brown (Carbon), and Finished Compost sorting with no strict timer. |
| 2 | **The Green Workshop** | Easy | Moving wooden conveyor belt, grass clippings, coffee grounds, eggshells, shredded cardboard, combo multipliers, 5-mistake limit. |
| 3 | **The Living Compost** | Medium | Arc stations around a central Living Compost mound, live Moisture & Heat indicators, bonus helper items (`Red Wiggler`, `Morning Dew`). |
| 4 | **Nature's Clockwork** | Hard | Orbiting compost bins on a rotating botanical gear platform + timed Thorny Vine Gates blocking direct drag routes. |
| 5 | **The Ultimate Compost Guardian** | Hard | Dual opposing conveyors, 4 simultaneous sliding & orbiting bins, 3 vine gates, Living Compost balance, and the Compost Guardian Trophy. |

## Game Controls

- **Mouse / Touch Drag:** Click or touch any organic material and drag it into the matching compost bin.
- **Hover / Hold:** Displays item name and illuminates compatible bins.
- **`Esc` or `P`:** Pause / Resume game.
- **`R`:** Quick-restart current level.

## Technologies Used

- **Frontend:** HTML5 Canvas 2D, Vanilla JavaScript (ES Modules), CSS3, Vite, GSAP, `socket.io-client`, Web Audio API
- **Backend:** Node.js 20+, Express.js, Socket.IO, Mongoose (MongoDB Atlas), Zod validation, Helmet, CORS, Compression, Express Rate Limit
- **Deployment:** Vercel (`vercel.json` + `api/[...path].js`)

## Project Structure

```text
compost-master/
├── frontend/
│   ├── docs/                 # Art direction brief & asset manifest
│   ├── public/               # Custom SVG assets & favicon
│   ├── src/
│   │   ├── game/
│   │   │   ├── config/       # Palette, materials catalog, 5 level configs
│   │   │   ├── engine/       # Game, GameLoop, Canvas, Camera, InputManager
│   │   │   ├── entities/     # Player (Coco), OrganicItem, CompostBin, Obstacle
│   │   │   ├── levels/       # BaseLevel + Level1..Level5
│   │   │   └── systems/      # Collision, Sorting, Scoring, Timer, Particles, Animation
│   │   ├── services/         # api.js, socket.js, audio.js
│   │   ├── styles/           # main.css, menu.css, game.css, responsive.css
│   │   └── main.js           # App entry & screen orchestration
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── api/
│   │   └── [...path].js      # Vercel Serverless Function entry (Express + Socket.IO hook)
│   ├── config/database.js    # Cached singleton MongoDB connection pool
│   ├── controllers/          # HTTP request handlers
│   ├── middleware/           # Zod validation & centralized error handler
│   ├── models/               # Mongoose schemas (Player, Score, Progress)
│   ├── routes/               # Express API routes
│   ├── services/             # Business logic + offline fallback
│   ├── sockets/              # Socket.IO event handlers
│   ├── tests/game.test.js    # Node test runner suite (game systems + API)
│   ├── utils/scoring.js      # Server-side score & star validation
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js                # Express app setup
│   ├── package.json
│   └── server.js             # Local HTTP + Socket.IO server
├── README.md
└── vercel.json
```

## Installation & Local Development

### 1. Install Dependencies
```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Configure Environment Variables
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `backend/.env` with your MongoDB Atlas connection string (`MONGODB_URI`) if testing cloud persistence. Without `MONGODB_URI`, the backend runs in local fallback mode automatically.

### 3. Run Development Servers (Frontend + Backend)
In two terminals:
```bash
cd backend && npm run dev
```
```bash
cd frontend && npm run dev
```
- Frontend dev server: `http://localhost:5173`
- Backend API + Socket.IO server: `http://localhost:3001`

### 4. Run Tests & Production Build
```bash
cd backend && npm test
cd frontend && npm run build
```

## API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health and MongoDB connection status |
| `GET` | `/api/levels` | Returns configuration metadata for all 5 levels |
| `GET` | `/api/player/:id` | Fetches or initializes a player profile |
| `POST` | `/api/scores` | Validates and stores a level completion score |
| `GET` | `/api/leaderboard` | Top validated scores (`?level=1..5&limit=10`) |
| `POST` | `/api/progress` | Persists unlocked levels, stars, and achievements |
| `GET` | `/api/progress/:playerId` | Retrieves saved level progression |

### Socket.IO Events
- `game:join` — Registers player room and returns best score
- `game:progress` — Synchronizes active level status
- `score:update` — Broadcasts validated score updates for leaderboard refresh
- `level:complete` — Persists completion payload with server-side validation
- `achievement:unlocked` — Acknowledges unlocked Compost Guardian badges

## Vercel Deployment (Multi-Service)

This repository uses [Vercel Services](https://vercel.com/docs/services) configured in `vercel.json`:
- **`backend`** (`root: "backend"`, `framework: "express"`, `entrypoint: "app.js"`) handles `/api/(.*)` and `/socket.io/(.*)`.
- **`frontend`** (`root: "frontend"`, `framework: "vite"`, `outputDirectory: "dist"`) handles `/(.*)`.

1. Push the repository to GitHub and import into **Vercel**.
2. Configure Environment Variables in Vercel Project Settings:
   - `MONGODB_URI`
   - `MONGODB_DB_NAME=compost_master`
   - `ALLOWED_ORIGINS=https://your-app.vercel.app`
   - `VITE_SOCKET_TRANSPORTS=websocket`
3. Test locally with `vercel dev` or deploy via Vercel Git integration / `vercel deploy`.

## Troubleshooting

- **Audio doesn't play immediately:** Browsers block Web Audio until a user click/tap. Click **Play Adventure** or any menu button to unlock nature ambience and SFX.
- **Offline / No MongoDB URI:** The game remains 100% playable using browser `localStorage` and automatically syncs when the API is reachable.
- **Socket.IO on Serverless:** Client reconnects automatically with exponential backoff; durable progress is always persisted via REST + MongoDB rather than in-memory socket state.
#   C o m p o s t - g a m e 
 
 