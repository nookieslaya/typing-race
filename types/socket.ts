import type { GameState } from "@/types/game"

// Server-to-client event contracts.
export type ServerToClientEvents = {
	"game:state": (state: GameState) => void
	"round:tick": (secondsLeft: number) => void
	"round:started": (endsAt: number) => void
	"round:finished": () => void
}

// Client-to-server event contracts.
export type ClientToServerEvents = {
	"player:join": (payload: { name: string }) => void
	"player:progress": (payload: { typedText: string }) => void
	"round:start": () => void

	"player:ready": (payload: { ready: boolean }) => void
}
