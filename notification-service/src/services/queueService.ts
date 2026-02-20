import Bull from "bull";
import { sendWelcomeEmail } from "./emailService.js";
import { emitToUser } from "./websocketService.js";

const redisUrl = new URL(process.env.REDIS_URL ?? "redis://localhost:6379");

export const notificationQueue = new Bull("notifications", {
    redis: { host: redisUrl.hostname, port: Number(redisUrl.port) || 6379 },
});

export type WelcomeEmailJob = {
    userId: string;
    email: string;
};

export type WsNotifyJob = {
    userId: string;
    event: string;
    email: string
};

export async function enqueueWelcomeEmail(data: WelcomeEmailJob) {
    return notificationQueue.add("welcome-email", data, {
        attempts: 5,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: true,
    });
}

export async function enqueueWsNotification(data: WsNotifyJob) {
    return notificationQueue.add("ws-notify", data, {
        attempts: 5,
        backoff: { type: "exponential", delay: 500 },
        removeOnComplete: true,
    });
}

export function startQueueWorkers() {
    notificationQueue.on("failed", (job, err) => {
        console.error(`[queue] Job ${job.name} failed:`, err.message);
    });

    notificationQueue.process("welcome-email", async (job) => {
        console.log("[queue] Processing welcome-email for", job.data.email);
        await sendWelcomeEmail(job.data);
        console.log("[queue] Welcome email sent to", job.data.email);
    });

    notificationQueue.process("ws-notify", async (job) => {
        await emitToUser(job.data.userId, job.data.event, { email: job.data.email });
    });
}
