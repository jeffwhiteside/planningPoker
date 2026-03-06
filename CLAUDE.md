# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Real-time planning poker web app for multiple teams. Teams join separate game rooms via unique URLs. Players pick Fibonacci story points per round; the admin (game creator) controls reveal and reset. A countdown timer and funny auto-names are included.

## Stack

- **Server**: Node.js + Express + Socket.io (in-memory state, no DB)
- **Client**: React + Vite (SPA, Socket.io-client)
- Port 3001 (server), Port 5173 (client dev)

## Commands

```bash
# Development (runs both server and client concurrently)
npm run dev

# Server only
npm run server

# Client only
npm run client
```

Run from the project root (`planningPoker/`).

## Architecture

```
planningPoker/
├── server/
│   ├── index.js          # Express + Socket.io server entry
│   ├── gameManager.js    # In-memory rooms/players state
│   └── funnyNames.js     # Funny name list (~30 names)
├── client/
│   ├── index.html
│   ├── vite.config.js    # Proxies /socket.io → localhost:3001
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx           # Phase-based routing (entry / game)
│       ├── socket.js         # Socket.io client singleton
│       ├── index.css
│       └── components/
│           ├── NameEntry.jsx     # Landing: name input + create/join
│           ├── GameRoom.jsx      # Main game view (orchestrates all below)
│           ├── CardDeck.jsx      # Fibonacci card selector
│           ├── PlayerList.jsx    # Players + ready indicators
│           ├── RevealedCards.jsx # Flipped cards + average after reveal
│           └── Timer.jsx         # Countdown timer with admin controls
└── package.json          # Root: concurrently scripts
```

## Game State

In-memory `Map<gameId, room>` on the server. No database. Rooms are deleted when all players leave.

## URL Pattern

`http://localhost:5173/?game=GAMEID` — share this URL to let others join.
