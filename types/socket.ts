import type { GameState } from "@/types/game";

// Keep event names and payloads in one place to avoid mismatches.
export type ServerToClientEvents = {
  "game:state": (state: GameState) => void;
  "round:tick": (secondsLeft: number) => void;
  "round:started": (endsAt: number) => void;
  "round:finished": () => void;
};

export type ClientToServerEvents = {
  "player:join": (payload: { name: string }) => void;
  "player:progress": (payload: { typedText: string }) => void;
  "round:start": () => void;
};
