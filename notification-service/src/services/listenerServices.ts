import { createClient } from "redis";
import { EventSchema, EventSchemaDTO } from "./listener.schema.js";
import { enqueueWelcomeEmail, enqueueWsNotification } from "./queueService.js";
import { z } from 'zod'


const redis = createClient({ url: process.env.REDIS_URL });
const sub = redis.duplicate();

export async function startRedisListener() {
    await redis.connect();
    await sub.connect();
    console.log("[listener] Subscribed to notify:events");

    await sub.subscribe("notify:events", async (message) => {
        console.log("[listener] Received event:", message);
        const parsed = EventSchema.safeParse(JSON.parse(message));
        if (!parsed.success) {
            console.error("[listener] Invalid event", z.prettifyError(parsed.error));
            return;
        }

        const evt = parsed.data;

        if (evt.type === "user.registered") {
            console.log("[listener] Enqueuing welcome email for", evt.email);
            await enqueueWelcomeEmail({ userId: evt.userId, email: evt.email });
        }

        await enqueueWsNotification({ userId: evt.userId, email: evt.email, event: evt.type });
    });
}
