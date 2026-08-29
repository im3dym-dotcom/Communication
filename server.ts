import { createServer } from "http";
import { parseCookie } from "cookie";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { SESSION_COOKIE, verifySessionToken } from "./src/lib/auth";
import { prisma } from "./src/lib/prisma";
import { setIO, userRoom } from "./src/lib/socket";

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new SocketIOServer(httpServer, {
    path: "/socket.io",
  });
  setIO(io);

  io.use(async (socket, nextFn) => {
    const cookieHeader = socket.handshake.headers.cookie;
    const cookies = cookieHeader ? parseCookie(cookieHeader) : {};
    const token = cookies[SESSION_COOKIE];
    if (!token) {
      nextFn(new Error("unauthorized"));
      return;
    }
    const session = await verifySessionToken(token);
    if (!session) {
      nextFn(new Error("unauthorized"));
      return;
    }
    socket.data.userId = session.userId;
    socket.data.name = session.name;
    nextFn();
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    socket.join(userRoom(userId));

    socket.on("conversation:join", async (conversationId: string, ack?: (res: { ok: boolean }) => void) => {
      if (typeof conversationId !== "string") {
        ack?.({ ok: false });
        return;
      }
      const participant = await prisma.conversationParticipant.findUnique({
        where: { conversationId_userId: { conversationId, userId } },
      });
      if (!participant) {
        ack?.({ ok: false });
        return;
      }
      socket.join(conversationId);
      ack?.({ ok: true });
    });

    socket.on(
      "message:send",
      async (
        payload: { conversationId: string; content: string },
        ack?: (res: { ok: boolean; error?: string; message?: unknown }) => void,
      ) => {
        const conversationId = payload?.conversationId;
        const content = payload?.content?.trim();
        if (!conversationId || !content) {
          ack?.({ ok: false, error: "invalid payload" });
          return;
        }

        const participant = await prisma.conversationParticipant.findUnique({
          where: { conversationId_userId: { conversationId, userId } },
        });
        if (!participant) {
          ack?.({ ok: false, error: "not a participant" });
          return;
        }

        const message = await prisma.message.create({
          data: { conversationId, senderId: userId, content },
          include: {
            sender: { select: { id: true, name: true, avatarColor: true } },
          },
        });

        io.to(conversationId).emit("message:new", message);

        // Also notify participants who have not joined the room yet (e.g. sidebar preview update).
        const participants = await prisma.conversationParticipant.findMany({
          where: { conversationId },
          select: { userId: true },
        });
        for (const p of participants) {
          io.to(userRoom(p.userId)).emit("conversation:updated", { conversationId });
        }

        ack?.({ ok: true, message });
      },
    );
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port} (${dev ? "development" : "production"})`);
  });
});
