"use client";

import { useEffect, useMemo, useState } from "react";

import { Leaderboard } from "@/components/leaderboard";
import { JoinForm } from "@/components/join-form";
import { RoundTimer } from "@/components/round-timer";
import { TypingArea } from "@/components/typing-area";
import { getSocket } from "@/lib/socket-client";
import type { GameState } from "@/types/game";

const initialState: GameState = {
  sentence: "",
  roundDurationSeconds: 60,
  roundStartedAt: null,
  roundEndsAt: null,
  roundNumber: 0,
  status: "waiting",
  players: {},
};

// Root client component for all game interactions.
export function GameClient() {
  const [name, setName] = useState("");
  const [typedText, setTypedText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [gameState, setGameState] = useState<GameState>(initialState);

  const players = useMemo(() => {
    return Object.values(gameState.players).sort((a, b) => b.wpm - a.wpm);
  }, [gameState.players]);

  useEffect(() => {
    const socket = getSocket();
    socket.connect();

    socket.on("game:state", (state) => {
      setGameState(state);
    });

    socket.on("round:tick", (time) => {
      setSecondsLeft(time);
    });

    socket.on("round:started", (endsAt) => {
      setTypedText("");
      setSecondsLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    });

    socket.on("round:finished", () => {
      setSecondsLeft(0);
    });

    return () => {
      socket.off("game:state");
      socket.off("round:tick");
      socket.off("round:started");
      socket.off("round:finished");
      socket.disconnect();
    };
  }, []);

  const handleJoin = () => {
    if (!name.trim()) {
      return;
    }

    getSocket().emit("player:join", { name: name.trim() });
  };

  const handleStartRound = () => {
    getSocket().emit("round:start");
  };

  const handleTypedTextChange = (value: string) => {
    setTypedText(value);

    // TO DO: Add simple input restrictions if needed (max length, disabled when finished).
    getSocket().emit("player:progress", { typedText: value });
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-2xl font-bold">Real-Time Typing Race</h1>
      <JoinForm name={name} onNameChange={setName} onJoin={handleJoin} />
      <RoundTimer secondsLeft={secondsLeft} onStartRound={handleStartRound} />
      <TypingArea
        sentence={gameState.sentence}
        typedText={typedText}
        disabled={gameState.status !== "running"}
        onTypedTextChange={handleTypedTextChange}
      />
      <Leaderboard players={players} />
    </main>
  );
}
