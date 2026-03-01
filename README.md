# Real-Time Typing Game (Next.js + Socket.io)

Simple full-stack typeracer project:

- Next.js App Router
- custom Node server
- Socket.io
- TypeScript
- in-memory game state (no database)

## Requirements

- Node.js 20+
- npm

## Run Locally

```bash
npm install
npm run dev
```

App URL: `http://localhost:3000`

## Game Flow

1. A player enters a name and joins.
2. Starting a round sets a global timer (default: 60s).
3. All players type the same sentence.
4. The server updates live:

- `progress`
- `accuracy`
- `wpm`
- `finish time`
- `ready` status (isReady)

5. The round ends when:

- time runs out, or
- the first player finishes the sentence.

## Scripts

- `npm run dev` - starts custom server (`server/index.ts`) + Next.js
- `npm run lint` - runs ESLint
- `npm run build` - production build

## Project Structure

```txt
app/                # Next.js App Router
components/         # UI (join, timer, typing area, leaderboard)
lib/                # Socket.io client helper
server/             # custom server + realtime game logic
types/              # shared TypeScript types (client + server)
```

## Key Files

- `server/index.ts` - HTTP server startup and Socket.io setup
- `server/socket-handlers.ts` - socket events and round logic
- `server/game-state.ts` - global in-memory `GameState`
- `components/game-client.tsx` - main client component
- `types/game.ts` - `Player` and `GameState` models
- `types/socket.ts` - socket event contracts

## Notes

- No database: restarting the server resets game state.
- The real-time WebSocket layer was initially scaffolded with AI assistance and then reviewed and validated manually.
