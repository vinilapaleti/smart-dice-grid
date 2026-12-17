# Smart Dice Grid: AI-Powered Strategy Game (MERN Stack)

A full-stack web version of the Python Tkinter "Smart Dice Grid Game - Pro AI Edition".

| Layer | Technology | What it does |
|---|---|---|
| Frontend | React 18 + Vite + React Router | Home page, game board, dice, scores, game-over screen, history dashboard |
| Backend | Node.js + Express | REST API, server-side dice rolls, move validation, AI turn |
| AI | JavaScript (Expectiminimax + Alpha-Beta) | Ported from the Python Minimax and improved |
| Database | MongoDB + Mongoose | Stores every game, move state, scores and results |

## Game rules (same as the Python version)
1. Roll two dice.
2. Pick **one** cell equal to the total, or **two** cells whose values add up to the total.
3. Each captured cell adds its **value** to your score.
4. A player who rolls a total with no legal move **loses immediately**.
5. When the grid is full, the higher score wins.

## What was improved from the Python code
| Original issue | Fix |
|---|---|
| Score counted cells, but the AI optimised cell values | Scoring uses **cell values** everywhere (display, winner, AI evaluation) |
| AI guessed a random dice sum (6, 7 or 8) | AI uses real dice probabilities (ways out of 36) at chance nodes |
| `moves[:5]` could drop the best move | Moves are ordered best-first, and only deeper levels use a beam of 8 |
| Dice could be faked in a web app | Dice are rolled on the **server**; moves are validated on the server |

## Prerequisites
- Node.js 18 or newer
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a free MongoDB Atlas connection string

## Setup and run
```bash
# 1. Install everything (root, server, client)
npm run install-all

# 2. Configure the database (edit server/.env if needed)
#    PORT=5000
#    MONGO_URI=mongodb://127.0.0.1:27017/smart-dice-grid

# 3. Start server (port 5000) and client (port 5173) together
npm run dev
```
Open **http://localhost:5173**.

To run the AI tests: `cd server && npm test`

### Production build
```bash
npm run build     # builds client/dist
npm start         # Express serves the API and the built React app on port 5000
```

## Project structure
```
smart-dice-grid/
├── package.json            # root scripts (install-all, dev, build)
├── server/
│   ├── server.js           # Express app + MongoDB connection
│   ├── models/Game.js      # Mongoose schema
│   ├── routes/game.js      # REST API
│   └── ai/
│       ├── engine.js       # Expectiminimax + Alpha-Beta
│       └── engine.test.js
└── client/
    ├── vite.config.js      # dev proxy: /api -> localhost:5000
    └── src/
        ├── App.jsx, main.jsx, api.js, styles.css
        ├── pages/          # Home, Game, Dashboard
        └── components/     # Board, Dice, GameOver
```

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/games/start` | `{ playerName, size }` creates a game |
| GET | `/api/games/:id` | Load a game (refresh or resume) |
| POST | `/api/games/:id/roll` | Server rolls the dice for the player |
| POST | `/api/games/:id/move` | `{ cells: [[r,c],[r,c]] }` validates the move, then the AI plays |
| GET | `/api/games/history` | Last 50 finished games |
| GET | `/api/games/stats` | Wins, losses, draws, win rate, best and average score |

## How the AI works (for your viva)
- **MAX node**: the AI picks the move that maximises (AI score minus human score).
- **MIN node**: the human is assumed to pick the move that minimises it.
- **Chance node**: the dice roll; each sum 2 to 12 is weighted by its probability.
- **Alpha-Beta pruning**: branches that cannot change the final decision are skipped, including through chance nodes (Star1 bounds).
- **Depth**: 3 plies for 3×3 and 4×4, 2 plies for 5×5 and 6×6 to keep replies fast.
