// Shared player model used by both server and client.
export type Player = {
  id: string;
  name: string;
  typedText: string;
  correctWords: number;
  wpm: number;
  accuracy: number;
  progress: number;
  mistakes: number;
  finishTimeSeconds: number | null;
  activeRound: number;
};

export type RoundStatus = "waiting" | "running" | "finished";

// In-memory game state for one global typing room.
export type GameState = {
  sentence: string;
  roundDurationSeconds: number;
  roundStartedAt: number | null;
  roundEndsAt: number | null;
  roundNumber: number;
  status: RoundStatus;
  players: Record<string, Player>;
};
