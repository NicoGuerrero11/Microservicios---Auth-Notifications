import * as z from 'zod';

export const RegisterSchema = z.object({
    email: z.email("invalid email"),
    password: z.string().min(8, "password must be at leat 8 characters long"),
    is_admin: z.boolean().default(false)
});

export const LoginSchema = z.object({
    email: z.email("invalid email"),
    password: z.string().min(8, "password must be at leat 8 characters long"),
});

export type RegisterDTO = z.infer<typeof RegisterSchema>;
export type LoginDTO = z.infer<typeof LoginSchema>;