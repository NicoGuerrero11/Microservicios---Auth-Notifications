import { createClient } from 'redis';
import { PublishNotificationInputSchema, type PublishNotificationInput } from './publish.schema.js';
import { NotificationEventSchema } from './notificationEvent.schema.js';

const redis = createClient({ url: process.env.REDIS_URL });
redis.on("error", (err) => console.error("Redis error", err));

let connected = false;
async function ensureRedis() {
    if (!connected) {
        await redis.connect();
        connected = true;
    }
}

export const publishNotification = async (input: PublishNotificationInput) => {
    // 1) valida input
    const parsed = PublishNotificationInputSchema.parse(input);

    // 2) construye evento
    const evt = {
        v: 1 as const,
        type: parsed.type,
        userId: parsed.userId,
        email: parsed.email,
        ts: Date.now(),
    };

    // 3) valida el evento final (garantiza contrato)
    NotificationEventSchema.parse(evt);

    // 4) publica
    await ensureRedis();
    await redis.publish("notify:events", JSON.stringify(evt));
};