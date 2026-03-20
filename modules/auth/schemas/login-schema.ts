import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().min(1, "O email é obrigatório"),
    password: z.string().min(1, "A senha é obrigatória"),
    rememberMe: z.boolean().default(false),
});

export type LoginFormData = z.infer<typeof loginSchema>;