import type { GameState, Player } from "../types/game";

// Default sentence used for all players.
const DEFAULT_SENTENCE = "The quick brown fox jumps over the lazy dog.";

// Single in-memory state for the whole game.
export const gameState: GameState = {
  sentence: DEFAULT_SENTENCE,
  roundDurationSeconds: 60,
  roundStartedAt: null,
  roundEndsAt: null,
  roundNumber: 0,
  status: "waiting",
  players: {},
};

// Adds or refreshes a player by socket id.
export const addPlayer = (id: string, name: string): Player => {
  const existingPlayer = gameState.players[id];
  if (existingPlayer) {
    existingPlayer.name = name;
    if (typeof existingPlayer.isReady !== "boolean") {
      existingPlayer.isReady = false;
    }
    return existingPlayer;
  }

  const player: Player = {
    id,
    name,
    typedText: "",
    correctWords: 0,
    wpm: 0,
    accuracy: 0,
    progress: 0,
    mistakes: 0,
    finishTimeSeconds: null,
    activeRound: 0,
    isReady: false,
  };

  gameState.players[id] = player;
  return player;
};

// Removes a player on disconnect.
export const removePlayer = (id: string): void => {
  delete gameState.players[id];
};

// Returns players ordered by WPM.
export const getLeaderboard = (): Player[] => {
  return Object.values(gameState.players).sort((a, b) => b.wpm - a.wpm);
};

// Starts a new round and initializes time boundaries.
export const startRoundState = (): void => {
  const now = Date.now();
  gameState.roundNumber += 1;
  gameState.status = "running";
  gameState.roundStartedAt = now;
  gameState.roundEndsAt = now + gameState.roundDurationSeconds * 1000;
};

// Finishes the current round (timer is stopped elsewhere).
export const finishRoundState = (): void => {
  gameState.status = "finished";
  gameState.roundStartedAt = null;
  gameState.roundEndsAt = null;
};
