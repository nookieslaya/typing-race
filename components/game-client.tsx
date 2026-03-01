"use client"

import { useEffect, useMemo, useState } from "react"

import { Leaderboard } from "@/components/leaderboard"
import { JoinForm } from "@/components/join-form"
import { RoundTimer } from "@/components/round-timer"
import { TypingArea } from "@/components/typing-area"
import { getSocket } from "@/lib/socket-client"
import type { GameState } from "@/types/game"

// Initial client state before the server sends data.
const initialState: GameState = {
	sentence: "",
	roundDurationSeconds: 60,
	roundStartedAt: null,
	roundEndsAt: null,
	roundNumber: 0,
	status: "waiting",
	players: {},
}

// Main client component: connects to Socket.io and renders the game.
export function GameClient() {
	const [name, setName] = useState("")
	const [typedText, setTypedText] = useState("")
	const [secondsLeft, setSecondsLeft] = useState(60)
	const [isReady, setIsReady] = useState(false)
	const [gameState, setGameState] = useState<GameState>(initialState)

	// const handleToggleReady = () => {
	// 	setIsReady(prev => !prev)
	// }

	// Toggles ready state and notifies the server.
	const handleToggleReady = () => {
		setIsReady(prev => {
			const next = !prev
			getSocket().emit("player:ready", { ready: next })
			return next
		})
	}

	// Derived leaderboard ordering.
	const players = useMemo(() => {
		return Object.values(gameState.players).sort((a, b) => b.wpm - a.wpm)
	}, [gameState.players])

	// Register socket listeners on mount.
	useEffect(() => {
		const socket = getSocket()
		socket.connect()

		socket.on("game:state", state => {
			setGameState(state)
		})

		socket.on("round:tick", time => {
			setSecondsLeft(time)
		})

		socket.on("round:started", endsAt => {
			setTypedText("")
			setSecondsLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))
		})

		socket.on("round:finished", () => {
			setSecondsLeft(0)
		})

		return () => {
			socket.off("game:state")
			socket.off("round:tick")
			socket.off("round:started")
			socket.off("round:finished")
			socket.disconnect()
		}
	}, [])

	// Sends player name to the server.
	const handleJoin = () => {
		if (!name.trim()) {
			return
		}

		getSocket().emit("player:join", { name: name.trim() })
	}

	// Requests round start.
	const handleStartRound = () => {
		getSocket().emit("round:start")
	}

	// Sends typing progress to the server.
	const handleTypedTextChange = (value: string) => {
		setTypedText(value)

		getSocket().emit("player:progress", { typedText: value })
	}

	return (
		<main className='mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 p-4 md:p-8'>
			<h1 className='text-2xl font-bold'>Real-Time Typing Race</h1>
			<JoinForm
				name={name}
				onNameChange={setName}
				onJoin={handleJoin}
				onToggleReady={handleToggleReady}
				isReady={isReady}
			/>
			<RoundTimer
				secondsLeft={secondsLeft}
				onStartRound={handleStartRound}
				disabled={!isReady}
			/>
			<TypingArea
				sentence={gameState.sentence}
				typedText={typedText}
				disabled={gameState.status !== "running"}
				onTypedTextChange={handleTypedTextChange}
			/>
			<Leaderboard players={players} />
		</main>
	)
}
