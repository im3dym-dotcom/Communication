import type { Server as SocketIOServer } from "socket.io";

// server.ts attaches the live Socket.IO server instance here so that
// Next.js route handlers (which run in a separate module graph) can
// reach it to push realtime events triggered by plain REST requests.
const globalForSocket = globalThis as unknown as { __io?: SocketIOServer };

export function setIO(io: SocketIOServer) {
  globalForSocket.__io = io;
}

export function getIO(): SocketIOServer | undefined {
  return globalForSocket.__io;
}

export function userRoom(userId: string) {
  return `user:${userId}`;
}
