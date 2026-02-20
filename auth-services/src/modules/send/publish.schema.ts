// schemas/publishNotificationInput.ts
import { z } from "zod";

export const PublishNotificationInputSchema = z.object({
    userId: z.string().min(1),
    type: z.string().min(1),
    email: z.email(),
});

export type PublishNotificationInput = z.infer<typeof PublishNotificationInputSchema>;