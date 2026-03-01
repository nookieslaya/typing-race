"use client";

import { io, type Socket } from "socket.io-client";

import type { ClientToServerEvents, ServerToClientEvents } from "@/types/socket";

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

// Returns a singleton Socket.io client instance.
export const getSocket = (): Socket<ServerToClientEvents, ClientToServerEvents> => {
  if (!socket) {
    // Manual connect to control timing in the UI.
    socket = io({
      autoConnect: false,
    });
  }

  return socket;
};
