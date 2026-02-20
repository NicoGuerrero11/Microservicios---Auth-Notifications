import { z } from "zod";

export const EventSchema = z.object({
    v: z.literal(1),
    type: z.string(),
    userId: z.string(),
    email: z.email(),
    ts: z.number(),
});

export type EventSchemaDTO = z.infer<typeof EventSchema>;

