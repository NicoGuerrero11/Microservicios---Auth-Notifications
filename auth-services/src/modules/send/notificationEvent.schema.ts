// schemas/notificationEvent.ts
import { z } from "zod";

export const NotificationEventSchema = z.object({
    v: z.literal(1),
    type: z.string().min(1),        // o z.enum([...]) si tienes lista fija
    userId: z.string().min(1),
    email: z.email(),           // puedes hacerlo estricto después
    ts: z.number().int().nonnegative(),
});

export type NotificationEvent = z.infer<typeof NotificationEventSchema>;