import "dotenv/config";
import { createServer } from "http";
import express from "express";
import { startWebsocketServer } from "./services/websocketService.js";
import { startQueueWorkers } from "./services/queueService.js";
import { startRedisListener } from "./services/listenerServices.js";

const app = express();
app.get("/health", (_req, res) => res.json({ ok: true }));

const httpServer = createServer(app);

startWebsocketServer(httpServer);
startQueueWorkers();
await startRedisListener();

httpServer.listen(Number(process.env.PORT ?? 3000), () => {
    console.log("notification-service up");
});