import type { Server as HttpServer } from "http";
import { Server } from "socket.io";

import {
  addPlayer,
  finishRoundState,
  gameState,
  removePlayer,
  startRoundState,
} from "./game-state";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket";

// Global round timer (single room).
let roundTimer: NodeJS.Timeout | null = null;

// Counts correct prefix characters for progress.
const countCorrectPrefixCharacters = (typedText: string, sentence: string): number => {
  const maxChars = Math.min(typedText.length, sentence.length);
  let correctPrefix = 0;

  for (let index = 0; index < maxChars; index += 1) {
    if (typedText[index] !== sentence[index]) {
      break;
    }

    correctPrefix += 1;
  }

  return correctPrefix;
};

// Counts fully correct words (used for WPM).
const countCorrectWords = (typedText: string, sentence: string): number => {
  const sentenceWords = sentence.trim().split(/\s+/);
  const typedWords = typedText.trim().split(/\s+/);

  if (typedWords.length === 1 && typedWords[0] === "") {
    return 0;
  }

  if (!typedText.endsWith(" ")) {
    typedWords.pop();
  }

  let correctWords = 0;
  const comparedWords = Math.min(typedWords.length, sentenceWords.length);

  for (let index = 0; index < comparedWords; index += 1) {
    if (typedWords[index] === sentenceWords[index]) {
      correctWords += 1;
    }
  }

  return correctWords;
};

// Ignores trailing whitespace in finish check.
const normalizeForFinishCheck = (text: string): string => {
  return text.replace(/\s+$/g, "");
};

// Counts newly added wrong characters (simple accuracy model).
const countNewMistakes = (
  previousText: string,
  nextText: string,
  sentence: string
): number => {
  if (nextText.length <= previousText.length) {
    return 0;
  }

  let mistakes = 0;
  for (let index = previousText.length; index < nextText.length; index += 1) {
    if (nextText[index] !== sentence[index]) {
      mistakes += 1;
    }
  }

  return mistakes;
};

// Produces a fresh per-round stats object.
const resetPlayerForCurrentRound = (): {
  typedText: string;
  correctWords: number;
  wpm: number;
  accuracy: number;
  progress: number;
  mistakes: number;
  finishTimeSeconds: number | null;
} => {
  return {
    typedText: "",
    correctWords: 0,
    wpm: 0,
    accuracy: 0,
    progress: 0,
    mistakes: 0,
    finishTimeSeconds: null,
  };
};

// Registers all Socket.io handlers for the game.
export const createSocketServer = (httpServer: HttpServer) => {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: "*",
    },
  });

  // Clears the active round timer.
  const clearRoundTimer = () => {
    if (roundTimer) {
      clearInterval(roundTimer);
      roundTimer = null;
    }
  };

  // Ends the round and broadcasts final state.
  const finishRound = () => {
    finishRoundState();
    io.emit("round:finished");
    io.emit("game:state", gameState);
    clearRoundTimer();
  };

  // Emits remaining time once per second.
  const startRoundTimer = () => {
    clearRoundTimer();

    roundTimer = setInterval(() => {
      if (!gameState.roundEndsAt) {
        return;
      }

      const secondsLeft = Math.max(
        0,
        Math.ceil((gameState.roundEndsAt - Date.now()) / 1000)
      );

      io.emit("round:tick", secondsLeft);

      if (secondsLeft <= 0) {
        finishRound();
      }
    }, 1000);
  };

  // One socket per browser tab.
  io.on("connection", (socket) => {
    socket.emit("game:state", gameState);

    // Registers or updates a player name.
    socket.on("player:join", ({ name }) => {
      const trimmedName = name.trim();
      addPlayer(socket.id, trimmedName || `Player-${socket.id.slice(0, 4)}`);
      io.emit("game:state", gameState);
    });


    // Updates player's ready status.
    socket.on("player:ready", ({ ready }) => {
		const player =
			gameState.players[socket.id] ??
			addPlayer(socket.id, `Player-${socket.id.slice(0, 4)}`)

		player.isReady = ready
		io.emit("game:state", gameState)
	})

    // Player sends current input (on each change).
    // Updates typing progress for a player.
    socket.on("player:progress", ({ typedText }) => {
      if (gameState.status !== "running") {
        return;
      }

      const player =
        gameState.players[socket.id] ??
        addPlayer(socket.id, `Player-${socket.id.slice(0, 4)}`);

      if (player.activeRound !== gameState.roundNumber) {
        Object.assign(player, resetPlayerForCurrentRound());
        player.activeRound = gameState.roundNumber;
      }

      if (player.finishTimeSeconds !== null) {
        return;
      }

      const previousTypedText = player.typedText;
      player.typedText = typedText;
      const correctCharacters = countCorrectPrefixCharacters(typedText, gameState.sentence);
      player.correctWords = countCorrectWords(typedText, gameState.sentence);
      player.mistakes += countNewMistakes(previousTypedText, typedText, gameState.sentence);

      const sentenceLength = gameState.sentence.length;
      player.progress = sentenceLength > 0 ? (correctCharacters / sentenceLength) * 100 : 0;
      const accuracyBase = correctCharacters + player.mistakes;
      player.accuracy = accuracyBase > 0 ? (correctCharacters / accuracyBase) * 100 : 0;

      const elapsedSeconds = gameState.roundStartedAt
        ? (Date.now() - gameState.roundStartedAt) / 1000
        : 0;
      const elapsedMinutes = Math.max(elapsedSeconds / 60, 1 / 60);
      player.wpm = Math.round(player.correctWords / elapsedMinutes);

      const hasFinishedSentence =
        normalizeForFinishCheck(typedText) === normalizeForFinishCheck(gameState.sentence);

      if (hasFinishedSentence) {
        player.finishTimeSeconds = Number(elapsedSeconds.toFixed(2));
        io.emit("game:state", gameState);
        finishRound();
        return;
      }

      io.emit("game:state", gameState);
    });

    // Starts a new round when requested by client.
    socket.on("round:start", () => {
      if (gameState.status === "running") {
        return;
      }

      startRoundState();
      io.emit("round:started", gameState.roundEndsAt ?? Date.now());
      io.emit("game:state", gameState);
      startRoundTimer();
    });

    // Removes player on disconnect.
    socket.on("disconnect", () => {
      removePlayer(socket.id);
      io.emit("game:state", gameState);
    });
  });

  return io;
};
