import { Server } from "socket.io";
import type { Server as HttpServer } from "http";

let io: Server | null = null;

export function startWebsocketServer(httpServer: HttpServer) {
    io = new Server(httpServer, { cors: { origin: "*" } });

    io.on("connection", (socket) => {
        // Ideal: autenticar con JWT y sacar userId del token.
        const userId = socket.handshake.query.userId as string | undefined;
        if (userId) socket.join(`user:${userId}`);
    });

    return io;
}

export async function emitToUser(userId: string, event: string, payload: unknown) {
    if (!io) throw new Error("Socket.io not initialized");
    io.to(`user:${userId}`).emit(event, payload);
}