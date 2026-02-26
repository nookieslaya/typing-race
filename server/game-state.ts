import type { GameState, Player } from "../types/game";

// One global sentence shared by all connected players in the round.
const DEFAULT_SENTENCE = "The quick brown fox jumps over the lazy dog.";

export const gameState: GameState = {
  sentence: DEFAULT_SENTENCE,
  roundDurationSeconds: 60,
  roundStartedAt: null,
  roundEndsAt: null,
  roundNumber: 0,
  status: "waiting",
  players: {},
};

export const addPlayer = (id: string, name: string): Player => {
  const existingPlayer = gameState.players[id];
  if (existingPlayer) {
    existingPlayer.name = name;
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
  };

  gameState.players[id] = player;
  return player;
};

export const removePlayer = (id: string): void => {
  delete gameState.players[id];
};

export const getLeaderboard = (): Player[] => {
  return Object.values(gameState.players).sort((a, b) => b.wpm - a.wpm);
};

export const startRoundState = (): void => {
  const now = Date.now();
  gameState.roundNumber += 1;
  gameState.status = "running";
  gameState.roundStartedAt = now;
  gameState.roundEndsAt = now + gameState.roundDurationSeconds * 1000;
};

export const finishRoundState = (): void => {
  gameState.status = "finished";
  gameState.roundStartedAt = null;
  gameState.roundEndsAt = null;
};
