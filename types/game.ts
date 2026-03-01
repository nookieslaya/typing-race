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
  isReady: boolean;
};

export type RoundStatus = "waiting" | "running" | "finished";

export type GameState = {
  sentence: string;
  roundDurationSeconds: number;
  roundStartedAt: number | null;
  roundEndsAt: number | null;
  roundNumber: number;
  status: RoundStatus;
  players: Record<string, Player>;
};
